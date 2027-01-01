import { afterEach, expect, spyOn, test } from "bun:test";
import worker, { type Context, type Env, verifySignature } from "./src/index.ts";
import { commands } from "./src/commands.ts";
import { threadStarterPlaceholder } from "../bot/notes.ts";

const api = "https://discord.com/api/v10";
const channelUrl = `${api}/channels/20`;
const messagesUrl = `${channelUrl}/messages?limit=100`;
const starterUrl = `${api}/channels/31/messages/20`;
const editUrl = `${api}/webhooks/app/tok/messages/@original`;
const openaiUrl = "https://api.openai.com/v1/chat/completions";
const supabase = "https://db.invalid";
const failure = "Command failed. Check Discord permissions and service configuration.";

const hex = (bytes: Uint8Array) => Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
const keys = await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]) as CryptoKeyPair;
const rawKey = await crypto.subtle.exportKey("raw", keys.publicKey);
if (!(rawKey instanceof ArrayBuffer)) throw new Error("Expected a raw public key");
const publicKey = hex(new Uint8Array(rawKey));
const timestamp = "1797841281";

const env: Env = {
  DISCORD_PUBLIC_KEY: publicKey,
  DISCORD_TOKEN: "test-token",
  DISCORD_APPLICATION_ID: "app",
  DISCORD_GUILD_ID: "10",
  DISCORD_CHANNEL_IDS: "30, 31",
  MYSSP_CHANNEL_IDS: "31",
  OPENAI_API_KEY: "test-openai",
  SUPABASE_URL: supabase,
  SUPABASE_SERVICE_ROLE_KEY: "test-key",
};

const thread = { id: "20", guild_id: "10", name: "Planning", parent_id: "30", type: 11 };
const command = {
  type: 2, token: "tok", application_id: "app", guild_id: "10", channel_id: "20",
  member: { user: { username: "Ana" }, permissions: "65536" },
  data: { id: "cmd", name: "summary", type: 1 },
};
const message = (type: number, username: string, content: string, timestamp: string, bot = false) =>
  ({ id: content, type, author: { username, bot }, content, timestamp, channel_id: "20" });
// Discord lists the newest message first.
const plain = [
  message(0, "Ana", "second", "2026-12-21T06:00:02.000+00:00"),
  message(0, "Cyr", "first", "2026-12-21T06:00:01.000+00:00"),
];
const history = [plain[0], message(threadStarterPlaceholder, "Cyr", "**Thread Starter**", "2026-12-21T06:00:00.500+00:00"), plain[1]];
const starter = { ...message(0, "Bob", "starter of the thread", "2026-12-21T06:00:00.000+00:00"), channel_id: "31" };
const actions = [{ task: "Review", owner: "Ana", due: "after lunch" }];
const copy = "Decision\n- Review — Ana — due after lunch";

// A POST signed the way Discord signs: the timestamp header followed by the raw body.
async function post(body: string, signed = body, omit?: "x-signature-ed25519" | "x-signature-timestamp") {
  const signature = hex(new Uint8Array(await crypto.subtle.sign("Ed25519", keys.privateKey,
    new TextEncoder().encode(timestamp + signed))));
  const headers: Record<string, string> = {};
  if (omit !== "x-signature-ed25519") headers["x-signature-ed25519"] = signature;
  if (omit !== "x-signature-timestamp") headers["x-signature-timestamp"] = timestamp;
  return new Request("https://worker.invalid/interactions", { method: "POST", body, headers });
}

type Call = { url: string; method: string; headers: Headers; body: unknown };
type Route = (call: Call) => Response | Promise<Response> | undefined;

// Replaces fetch for one scenario and records every outbound call; unhandled URLs are reported.
function mockFetch(route: Route) {
  const calls: Call[] = [];
  const unexpected: string[] = [];
  const original = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const call = { url: String(input), method: init?.method ?? "GET", headers: new Headers(init?.headers), body: init?.body };
    calls.push(call);
    const response = await route(call);
    if (response) return response;
    unexpected.push(`${call.method} ${call.url}`);
    return new Response("unexpected request", { status: 500 });
  }) as typeof fetch;
  restore.push(() => { globalThis.fetch = original; });
  return { calls, unexpected };
}

// OpenAI answers with fixed notes and Supabase saves them, as in bot/notes.test.ts.
function services(inputs: string[]): Route {
  return call => {
    if (call.url === editUrl) return Response.json({});
    if (call.url === openaiUrl) {
      inputs.push(JSON.parse(String(call.body)).messages[1].content);
      return Response.json({ choices: [{ message: { content: JSON.stringify({ summary: "Decision", actions }) } }] });
    }
    if (call.url.startsWith(supabase)) return call.method === "GET" ? Response.json([]) : new Response(null, { status: 204 });
    return undefined;
  };
}

const restore: (() => void)[] = [];
const reset = () => { for (const undo of restore.splice(0)) undo(); };
afterEach(reset);

// Collects what the handler passes to waitUntil so a test can wait for the background work.
function capture() {
  const work: Promise<unknown>[] = [];
  const ctx: Context = { waitUntil: promise => { work.push(promise); } };
  return { ctx, settled: () => Promise.all(work) };
}

// Sends a signed interaction and returns once its background work has settled.
async function run(body: object = command, overrides: Partial<Env> = {}) {
  const { ctx, settled } = capture();
  const response = await worker.fetch(await post(JSON.stringify(body)), { ...env, ...overrides }, ctx);
  await settled();
  return response;
}

const outline = (calls: Call[]) => calls.map(call => {
  const url = new URL(call.url);
  const query = [...url.searchParams].map(([name, value]) => `${name}=${value}`).join("&");
  return `${call.method} ${url.origin}${url.pathname}${query && `?${query}`}`;
});
const bodyOf = (calls: Call[], url: string) => {
  const call = calls.find(item => item.url === url);
  expect(call).toBeDefined();
  return JSON.parse(String(call?.body));
};
const saveUrl = `${supabase}/rest/v1/rpc/save_discord_note`;
const edited = (calls: Call[]) => bodyOf(calls, editUrl);

test("a request signed like Discord is accepted; PING and unknown interactions are acknowledged", async () => {
  const { calls, unexpected } = mockFetch(() => undefined);
  expect(commands.map(command => command.name)).toEqual(["summary"]);
  const ping = await run({ type: 1 });
  expect(ping.status).toBe(200);
  expect(await ping.json()).toEqual({ type: 1 });
  const unknown = await run({ type: 2, token: "tok", data: { name: "unknown" } });
  expect(unknown.status).toBe(200);
  expect(await unknown.json()).toEqual({});
  expect(calls).toEqual([]);
  expect(unexpected).toEqual([]);
});

test("a tampered body, a missing signature header or a missing key is refused with 401", async () => {
  const { calls } = mockFetch(() => undefined);
  const tampered = await worker.fetch(await post(JSON.stringify(command), JSON.stringify({ ...command, channel_id: "99" })), env, capture().ctx);
  expect(tampered.status).toBe(401);
  expect(await tampered.text()).toBe("Bad request signature.");
  for (const header of ["x-signature-ed25519", "x-signature-timestamp"] as const) {
    const missing = await worker.fetch(await post(JSON.stringify(command), undefined, header), env, capture().ctx);
    expect(missing.status).toBe(401);
    expect(await missing.text()).toBe("Bad request signature.");
  }
  const malformed = new Headers({ "x-signature-ed25519": "zz", "x-signature-timestamp": "1" });
  expect(await verifySignature(malformed, new ArrayBuffer(0), publicKey)).toBe(false);
  expect(await verifySignature(malformed, new ArrayBuffer(0), undefined)).toBe(false);
  // Without the public key configured, even a correctly signed request is refused.
  const unsigned = await worker.fetch(await post(JSON.stringify(command)), { ...env, DISCORD_PUBLIC_KEY: "" }, capture().ctx);
  expect(unsigned.status).toBe(401);
  expect(calls).toEqual([]);
});

test("only POST is accepted", async () => {
  mockFetch(() => undefined);
  const response = await worker.fetch(new Request("https://worker.invalid/interactions"), env, capture().ctx);
  expect(response.status).toBe(405);
  expect(await response.text()).toBe("Method not allowed.");
});

test("a signed /summary is deferred at once; the saved notes are then edited into the reply", async () => {
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  const inputs: string[] = [];
  const { calls, unexpected } = mockFetch(call => {
    if (call.url === channelUrl) return gate.then(() => Response.json(thread));
    if (call.url === messagesUrl) return Response.json(plain);
    return services(inputs)(call);
  });
  const { ctx, settled } = capture();
  const response = await worker.fetch(await post(JSON.stringify(command)), env, ctx);
  expect(await response.json()).toEqual({ type: 5, data: { flags: 64 } });
  expect(outline(calls)).toEqual([`GET ${channelUrl}`]);
  release();
  await settled();
  expect(outline(calls)).toEqual([
    `GET ${channelUrl}`,
    `GET ${messagesUrl}`,
    `GET ${supabase}/rest/v1/discord_notes?select=input_hash,discord_copy,title,project&id=eq.20`,
    `POST ${openaiUrl}`,
    `POST ${saveUrl}`,
    `PATCH ${editUrl}`,
  ]);
  for (const call of calls.filter(call => call.url.startsWith(api))) {
    expect(call.headers.get("Authorization")).toBe("Bot test-token");
  }
  for (const call of calls.filter(call => call.url.startsWith(supabase))) {
    expect(call.headers.get("apikey")).toBe("test-key");
    expect(call.headers.get("Authorization")).toBe("Bearer test-key");
  }
  expect(calls[3].headers.get("Authorization")).toBe("Bearer test-openai");
  expect(inputs).toEqual(["Cyr: first\nAna: second"]);
  const save = bodyOf(calls, saveUrl);
  expect(save.note).toEqual({
    id: "20", guild_id: "10", channel_id: "20", title: "Planning", kind: "thread", project: "MRG",
    input_hash: expect.stringMatching(/^[a-f0-9]{64}$/), summary: "Decision", discord_copy: copy,
  });
  expect(save.items).toEqual(actions);
  expect(edited(calls)).toEqual({ content: copy, allowed_mentions: { parse: [] } });
  expect(calls[5].headers.get("Content-Type")).toBe("application/json");
  expect(unexpected).toEqual([]);
});

test("a thread starter placeholder fetches the parent-channel starter, which then leads the discussion", async () => {
  const inputs: string[] = [];
  const mysspThread = { ...thread, parent_id: "31" };
  const { calls, unexpected } = mockFetch(call => {
    if (call.url === channelUrl) return Response.json(mysspThread);
    if (call.url === messagesUrl) return Response.json(history);
    if (call.url === starterUrl) return Response.json(starter);
    return services(inputs)(call);
  });
  await run();
  expect(calls[2].url).toBe(starterUrl);
  expect(calls[2].headers.get("Authorization")).toBe("Bot test-token");
  expect(inputs).toEqual(["Bob: starter of the thread\nCyr: first\nAna: second"]);
  expect(bodyOf(calls, saveUrl).note).toMatchObject({ project: "MYSSP", title: "Planning" });
  expect(edited(calls)).toEqual({ content: copy, allowed_mentions: { parse: [] } });
  expect(unexpected).toEqual([]);
  reset();
  // A 404 means the thread has no starter message in its parent channel.
  const missing = mockFetch(call => {
    if (call.url === starterUrl) return new Response(null, { status: 404 });
    if (call.url === channelUrl) return Response.json(mysspThread);
    if (call.url === messagesUrl) return Response.json(history);
    return services(inputs)(call);
  });
  await run();
  expect(inputs.at(-1)).toBe("Cyr: first\nAna: second");
  expect(edited(missing.calls).content).toBe(copy);
  expect(missing.unexpected).toEqual([]);
});

const refusals: { name: string; command?: object; channel?: object; env?: Partial<Env>; looksUpChannel?: boolean; reply: string }[] = [
  { name: "an unapproved parent channel", channel: { parent_id: "99" }, looksUpChannel: true, reply: "Use /summary in an approved thread." },
  { name: "a member without Read Message History", command: { member: { permissions: "2048" } }, looksUpChannel: true, reply: "You need Read Message History." },
  { name: "a private thread", channel: { type: 12 }, looksUpChannel: true, reply: "Use /summary in a public thread or forum post." },
  { name: "a thread in another guild", channel: { guild_id: "11" }, looksUpChannel: true, reply: "This bot is not set up for this server." },
  { name: "a guild other than the configured one", env: { DISCORD_GUILD_ID: "11" }, reply: "This bot is not set up for this server." },
  { name: "a direct message", command: { guild_id: undefined }, reply: "This bot is not set up for this server." },
];

test("each refused case replies with its message and never calls OpenAI or Supabase", async () => {
  for (const { command: fields, channel, env: overrides, looksUpChannel, reply } of refusals) {
    const inputs: string[] = [];
    const { calls, unexpected } = mockFetch(call => {
      if (call.url === channelUrl) return Response.json({ ...thread, ...channel });
      return services(inputs)(call);
    });
    const response = await run({ ...command, ...fields }, overrides);
    expect(await response.json()).toEqual({ type: 5, data: { flags: 64 } });
    expect(edited(calls)).toEqual({ content: reply, allowed_mentions: { parse: [] } });
    expect(outline(calls)).toEqual([...(looksUpChannel ? [`GET ${channelUrl}`] : []), `PATCH ${editUrl}`]);
    expect(inputs).toEqual([]);
    expect(unexpected).toEqual([]);
    reset();
  }
});

test("a failing outbound call ends in the generic failure message", async () => {
  const logged = spyOn(console, "error").mockImplementation(() => {});
  for (const [broken, status] of [[channelUrl, 403], [openaiUrl, 500]] as const) {
    const inputs: string[] = [];
    const { calls, unexpected } = mockFetch(call => {
      if (call.url === broken) return new Response("broken", { status });
      if (call.url === channelUrl) return Response.json(thread);
      if (call.url === messagesUrl) return Response.json(plain);
      return services(inputs)(call);
    });
    await run();
    expect(edited(calls)).toEqual({ content: failure, allowed_mentions: { parse: [] } });
    expect(calls.some(call => call.url === saveUrl)).toBe(false);
    expect(unexpected).toEqual([]);
    reset();
  }
  restore.push(() => logged.mockRestore());
  expect(logged).toHaveBeenCalledTimes(2);
});
