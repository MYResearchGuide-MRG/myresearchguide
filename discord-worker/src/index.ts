// Receives Discord slash commands over HTTPS and answers /summary by saving an
// AI summary of the current thread to the knowledge base.
// Secrets: DISCORD_PUBLIC_KEY, DISCORD_TOKEN, DISCORD_APPLICATION_ID,
// OPENAI_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and optionally
// DISCORD_GUILD_ID, DISCORD_CHANNEL_IDS and MYSSP_CHANNEL_IDS (comma-separated channel ids).
import { discussionText, notes, threadStarterPlaceholder, type Message } from "../../bot/notes.ts";

const api = "https://discord.com/api/v10";
// Bit 16 of a member's permission bits: Read Message History.
const readMessageHistory = 65536n;
const failure = "Command failed. Check Discord permissions and service configuration.";

export type Env = {
  DISCORD_PUBLIC_KEY: string;
  DISCORD_TOKEN: string;
  DISCORD_APPLICATION_ID: string;
  DISCORD_GUILD_ID?: string;
  DISCORD_CHANNEL_IDS?: string;
  MYSSP_CHANNEL_IDS?: string;
  OPENAI_API_KEY: string;
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
};

// The interaction fields this Worker reads; Discord sends many more.
type Interaction = {
  type: number;
  token?: string;
  data?: { name?: unknown };
  guild_id?: unknown;
  channel_id?: unknown;
  member?: unknown;
};

type ThreadChannel = { id: string; guild_id: string; name: string; parent_id: string | null };

// The handler needs only waitUntil, so tests can pass a plain object. (Naming the runtime's
// ExecutionContext here would make the generated Worker types reject this module's other exports.)
export type Context = { waitUntil(promise: Promise<unknown>): void };

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
const listed = (value: string | undefined) => value?.split(",").map(id => id.trim()).filter(Boolean) ?? [];

function bytes(hex: string) {
  if (!/^[0-9a-f]+$/.test(hex) || hex.length % 2 !== 0) throw new Error("Invalid hex");
  return Uint8Array.from(hex.match(/../g) ?? [], byte => parseInt(byte, 16));
}

// Discord signs the timestamp header followed by the raw request body.
export async function verifySignature(headers: Headers, body: ArrayBuffer, publicKey: string | undefined) {
  const signature = headers.get("x-signature-ed25519");
  const timestamp = headers.get("x-signature-timestamp");
  if (!signature || !timestamp || !publicKey) return false;
  try {
    const prefix = new TextEncoder().encode(timestamp);
    const message = new Uint8Array(prefix.length + body.byteLength);
    message.set(prefix);
    message.set(new Uint8Array(body), prefix.length);
    const key = await crypto.subtle.importKey("raw", bytes(publicKey), "Ed25519", false, ["verify"]);
    return await crypto.subtle.verify("Ed25519", key, bytes(signature), message);
  } catch {
    return false;
  }
}

function hasReadHistory(member: unknown) {
  const bits = isRecord(member) ? member.permissions : undefined;
  if (typeof bits !== "string") return false;
  try {
    return (BigInt(bits) & readMessageHistory) !== 0n;
  } catch {
    return false;
  }
}

function botHeaders(env: Env) {
  return { Authorization: `Bot ${env.DISCORD_TOKEN}` };
}

async function discord(path: string, env: Env): Promise<Response> {
  const response = await fetch(`${api}${path}`, { headers: botHeaders(env) });
  if (!response.ok) throw new Error(`Discord ${path}: ${response.status}`);
  return response;
}

function threadChannel(value: Record<string, unknown>): ThreadChannel | undefined {
  const { id, guild_id, name, parent_id } = value;
  if (typeof id !== "string" || typeof guild_id !== "string" || typeof name !== "string" ||
      (parent_id !== null && typeof parent_id !== "string")) return undefined;
  return { id, guild_id, name, parent_id };
}

async function starter(channel: ThreadChannel, env: Env): Promise<Message | undefined> {
  const path = `/channels/${encodeURIComponent(channel.parent_id ?? "")}/messages/${encodeURIComponent(channel.id)}`;
  const response = await fetch(`${api}${path}`, { headers: botHeaders(env) });
  if (response.status === 404) return undefined;
  if (!response.ok) throw new Error(`Discord ${path}: ${response.status}`);
  const message: unknown = await response.json();
  if (!isRecord(message)) throw new Error(`Invalid response for Discord ${path}`);
  return message as Message;
}

// These checks run in order. Each rejection returns its message without calling OpenAI or Supabase.
async function summary(interaction: Interaction, env: Env): Promise<string> {
  const guild = interaction.guild_id;
  if (typeof guild !== "string") return "This bot is not set up for this server.";
  if (env.DISCORD_GUILD_ID && env.DISCORD_GUILD_ID !== guild) return "This bot is not set up for this server.";
  const channelId = interaction.channel_id;
  if (typeof channelId !== "string") throw new Error("Interaction has no channel");

  const raw: unknown = await (await discord(`/channels/${encodeURIComponent(channelId)}`, env)).json();
  if (!isRecord(raw)) throw new Error("Invalid channel response");
  if (raw.type !== 11 && raw.type !== 10) return "Use /summary in a public thread or forum post.";
  const channel = threadChannel(raw);
  if (!channel) throw new Error("Invalid thread channel response");
  if (channel.guild_id !== guild) return "This bot is not set up for this server.";

  const approved = listed(env.DISCORD_CHANNEL_IDS);
  if (approved.length > 0 && (channel.parent_id === null || !approved.includes(channel.parent_id))) {
    return "Use /summary in an approved thread.";
  }
  if (!hasReadHistory(interaction.member)) return "You need Read Message History.";

  // Discord returns the newest message first; discussionText puts them in order.
  const path = `/channels/${encodeURIComponent(channel.id)}/messages?limit=100`;
  const history: unknown = await (await discord(path, env)).json();
  if (!Array.isArray(history)) throw new Error(`Invalid response for Discord ${path}`);
  const messages = history as Message[];
  const opener = messages.some(message => message.type === threadStarterPlaceholder) ? await starter(channel, env) : undefined;
  const project = channel.parent_id !== null && listed(env.MYSSP_CHANNEL_IDS).includes(channel.parent_id) ? "MYSSP" : "MRG";

  return await notes({ openai: env.OPENAI_API_KEY, url: env.SUPABASE_URL, key: env.SUPABASE_SERVICE_ROLE_KEY })
    .publish({ kind: "thread", guild_id: channel.guild_id, channel_id: channel.id, title: channel.name, project },
      discussionText(messages, opener));
}

// Returns the text to show even when a step fails, so the user always gets a reply.
async function summarize(interaction: Interaction, env: Env): Promise<string> {
  try {
    return await summary(interaction, env);
  } catch (error) {
    console.error("summary failed", error);
    return failure;
  }
}

async function editReply(interaction: Interaction, env: Env) {
  const token = interaction.token;
  if (!token) throw new Error("Interaction has no token");
  const path = `/webhooks/${encodeURIComponent(env.DISCORD_APPLICATION_ID)}/${encodeURIComponent(token)}/messages/@original`;
  const content = await summarize(interaction, env);
  const response = await fetch(`${api}${path}`, {
    method: "PATCH",
    headers: { ...botHeaders(env), "Content-Type": "application/json" },
    body: JSON.stringify({ content, allowed_mentions: { parse: [] } }),
  });
  if (!response.ok) throw new Error(`Discord ${path}: ${response.status}`);
}

function parse(body: ArrayBuffer): Interaction | undefined {
  try {
    const value: unknown = JSON.parse(new TextDecoder().decode(body));
    return isRecord(value) && typeof value.type === "number" ? (value as Interaction) : undefined;
  } catch {
    return undefined;
  }
}

const worker = {
  async fetch(request: Request, env: Env, ctx: Context): Promise<Response> {
    if (request.method !== "POST") return new Response("Method not allowed.", { status: 405 });
    const body = await request.arrayBuffer();
    if (!await verifySignature(request.headers, body, env.DISCORD_PUBLIC_KEY)) {
      return new Response("Bad request signature.", { status: 401 });
    }
    const interaction = parse(body);
    if (!interaction) return new Response("Unsupported interaction.", { status: 400 });
    if (interaction.type === 1) return Response.json({ type: 1 });
    if (interaction.type === 2 && interaction.data?.name === "summary") {
      // A deferred reply, visible only to the user; the text arrives when the background work settles.
      ctx.waitUntil(editReply(interaction, env).catch(error => console.error("summary failed", error)));
      return Response.json({ type: 5, data: { flags: 64 } });
    }
    return Response.json({});
  },
};

export default worker;
