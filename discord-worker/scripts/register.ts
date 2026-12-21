// Replaces one Discord guild's slash commands with the list in src/commands.ts.
// Run with `bun run register` after setting the three variables in the environment or .env.
import { commands } from "../src/commands.ts";

const { DISCORD_TOKEN, DISCORD_APPLICATION_ID, DISCORD_GUILD_ID } = process.env;
if (!DISCORD_TOKEN || !DISCORD_APPLICATION_ID || !DISCORD_GUILD_ID) {
  console.error("Set DISCORD_TOKEN, DISCORD_APPLICATION_ID and DISCORD_GUILD_ID.");
  process.exit(1);
}

const url = `https://discord.com/api/v10/applications/${encodeURIComponent(DISCORD_APPLICATION_ID)}` +
  `/guilds/${encodeURIComponent(DISCORD_GUILD_ID)}/commands`;
const response = await fetch(url, {
  method: "PUT",
  headers: { Authorization: `Bot ${DISCORD_TOKEN}`, "Content-Type": "application/json" },
  body: JSON.stringify(commands),
});
console.log(`${response.status} ${await response.text()}`);
process.exit(response.status === 200 ? 0 : 1);
