import {
  ChannelType, Client, Events, GatewayIntentBits, MessageFlags, PermissionFlagsBits,
  type ChatInputCommandInteraction, type ThreadChannel, type VoiceChannel,
} from "discord.js";
import { entersState, joinVoiceChannel, VoiceConnectionStatus } from "@discordjs/voice";
import { capture } from "./audio.ts";
import { discussionText, notes, threadStarterPlaceholder, type Message } from "./notes.ts";

// A thread created from a message keeps its starter in the parent channel.
async function threadText(thread: ThreadChannel) {
  const messages = await thread.messages.fetch({ limit: 100, cache: false });
  const record = (m: { type: number; author: { username: string; bot: boolean }; content: string; createdTimestamp: number }): Message =>
    ({ type: m.type, author: m.author, content: m.content, timestamp: m.createdTimestamp });
  const starter = [...messages.values()].some(m => m.type === threadStarterPlaceholder)
    ? await thread.fetchStarterMessage({ cache: false }).catch(error => {
      if (error.code !== 10008) throw error;
      return null;
    })
    : null;
  return discussionText([...messages.values()].map(record), starter ? record(starter) : undefined);
}

function required(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}

const guildId = required("DISCORD_GUILD_ID");
const channels = new Set(required("DISCORD_CHANNEL_IDS").split(",").map(id => id.trim()));
const myssp = new Set(process.env.MYSSP_CHANNEL_IDS?.split(",").map(id => id.trim()));
function project(channelId: string) {
  return myssp.has(channelId) ? "MYSSP" : "MRG";
}

const { publish, transcribe } = notes({
  openai: required("OPENAI_API_KEY"), url: required("SUPABASE_URL"),
  key: required("SUPABASE_SERVICE_ROLE_KEY"),
});
const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates, GatewayIntentBits.MessageContent],
  allowedMentions: { parse: [] },
});

const commands = [
  { name: "summary", description: "Summarize the latest 100 thread messages via OpenAI and save to the admin dashboard" },
  { name: "join", description: "Start opt-in notes in your voice channel" },
  { name: "consent", description: "Allow OpenAI to transcribe my voice for this call and share notes with this VC and site admins" },
  { name: "withdraw", description: "Stop capturing my voice for this call" },
  { name: "leave", description: "End the meeting and save notes" },
];
client.once(Events.ClientReady, async ready => {
  try {
    const guild = await ready.guilds.fetch(guildId);
    for (const command of commands) await guild.commands.create(command);
    console.info("Discord notes ready");
  } catch {
    console.error("Cannot register guild commands. Check the guild ID and app installation.");
    await client.destroy();
    process.exitCode = 1;
  }
});

let meeting: ReturnType<typeof start> | undefined;

function start(channel: VoiceChannel, owner: string, session: string) {
  const connection = joinVoiceChannel({
    channelId: channel.id, guildId, adapterCreator: channel.guild.voiceAdapterCreator,
    selfDeaf: false, selfMute: true,
  });
  const allowed = new Map<string, string>();
  const audio = capture(connection.receiver, allowed, transcribe);
  const timeout = setTimeout(() => void finish(), 2 * 60 * 60 * 1000);
  connection.once(VoiceConnectionStatus.Disconnected, () => void finish());
  connection.on("error", () => void finish());

  async function finish() {
    if (meeting?.session !== session) return;
    meeting = undefined;
    clearTimeout(timeout);
    const transcript = audio.stop();
    if (connection.state.status !== VoiceConnectionStatus.Destroyed) connection.destroy();
    const summary = await transcript.then(text => publish({
      kind: "voice", guild_id: guildId, channel_id: channel.id, title: channel.name, session,
      project: project(channel.id),
    }, text)).catch(() => "Failed to generate meeting notes. Check the transcription and summary service.");
    await channel.send(`Voice notes ended.\n${summary}`).catch(() => console.error("Cannot post meeting result"));
  }
  return { channel, session, owner, allowed, audio, connection, finish, announced: false };
}

client.on(Events.VoiceStateUpdate, (before, after) => {
  const call = meeting;
  if (!call || before.channelId !== call.channel.id || after.channelId === before.channelId) return;
  call.audio.leave(before.id);
  call.allowed.delete(before.id);
  if (before.id === client.user?.id || !call.channel.members.some(m => !m.user.bot)) void call.finish();
});

async function run(i: ChatInputCommandInteraction<"cached">) {
  if (i.commandName === "summary") {
    const thread = i.channel;
    if (!thread?.isThread() || thread.type === ChannelType.PrivateThread ||
        !thread.parentId || !channels.has(thread.parentId)) return "Use /summary in an approved public thread or forum post.";
    if (!i.memberPermissions.has(PermissionFlagsBits.ReadMessageHistory)) return "You need Read Message History.";
    return publish({
      kind: "thread", guild_id: guildId, channel_id: thread.id, title: thread.name,
      project: project(thread.parentId),
    }, await threadText(thread));
  }

  const channel = i.member.voice.channel;
  if (channel?.type !== ChannelType.GuildVoice || !channels.has(channel.id)) return "Join an approved voice channel first.";
  if (i.commandName === "join") {
    if (meeting) return "A meeting is already running.";
    if (!channel.joinable || !channel.permissionsFor(i.client.user)?.has(PermissionFlagsBits.SendMessages)) {
      return "I need permission to connect and send notices in the voice channel.";
    }
    const call = meeting = start(channel, i.user.id, i.id);
    try {
      await entersState(call.connection, VoiceConnectionStatus.Ready, 20_000);
      await channel.send("Voice notes are open for up to 2 hours. Only /consent speakers are sent to OpenAI for transcription. Notes go to this chat and website admins. /withdraw stops future capture. The host can end with /leave.");
      call.announced = true;
    } catch {
      await call.finish();
      return "Could not start notes. Check voice and chat permissions.";
    }
    return "Connected. Each speaker must use /consent, including you.";
  }
  if (!meeting || channel.id !== meeting.channel.id) return "No meeting in your voice channel.";
  if (i.commandName === "leave") {
    if (meeting.owner !== i.user.id && !i.memberPermissions.has(PermissionFlagsBits.ManageGuild)) return "Only the host or a server manager can end notes.";
    await meeting.finish();
    return "Disconnected. Check the voice channel chat for the result.";
  }
  if (i.commandName === "withdraw") {
    meeting.allowed.delete(i.user.id);
    meeting.audio.revoke(i.user.id);
    return "Stopped capturing your voice and removed your contributions from these meeting notes.";
  }
  if (i.commandName !== "consent" || !meeting.announced) return "Still connecting. Try again shortly.";
  meeting.allowed.set(i.user.id, i.member.displayName);
  return "Your speech will be transcribed until you leave or use /withdraw.";
}

client.on(Events.InteractionCreate, async i => {
  if (!i.isChatInputCommand() || !i.inCachedGuild() || i.guildId !== guildId ||
      !commands.some(c => c.name === i.commandName)) return;
  try {
    await i.deferReply({ flags: MessageFlags.Ephemeral });
    await i.editReply(await run(i));
  } catch {
    await i.editReply("Command failed. Check Discord permissions and service configuration.")
      .catch(() => console.error("Cannot reply to command"));
  }
});

await client.login(required("DISCORD_TOKEN"));
