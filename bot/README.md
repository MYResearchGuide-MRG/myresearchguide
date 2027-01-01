# MRG and MYSSP knowledge base

Admins can add notes, search by project or owner and complete action items at `/dashboard/knowledge`. These operations work without OpenAI. The old `/dashboard/discord` link redirects here.

## `/summary` on Cloudflare Workers

Cloudflare Workers cannot open the UDP connection that Discord voice needs, so only the text side runs there. `discord-worker/` receives `/summary` over HTTPS and saves to the same knowledge base. Voice notes still need the Node bot described below on an always-on host.

1. Apply the two migrations in step 1 below and have the project URL and service-role key ready.
2. In `discord-worker/`, run `bun install --frozen-lockfile`, `bun run check` and `bun test`.
3. Deploy with `CLOUDFLARE_ACCOUNT_ID=<account id> wrangler deploy`. It is live at `https://mrg-discord-notes.undivisible.workers.dev`.
4. Set each secret with `wrangler secret put NAME`: `DISCORD_PUBLIC_KEY`, `DISCORD_TOKEN`, `DISCORD_APPLICATION_ID`, `OPENAI_API_KEY`, `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Three are optional: `DISCORD_GUILD_ID` limits the bot to one server, `DISCORD_CHANNEL_IDS` limits it to threads under those parent channels (leave it out to allow every channel the bot can read), and `MYSSP_CHANNEL_IDS` tags those channels as MYSSP.
5. In the Discord Developer Portal, paste the Worker URL into Interactions Endpoint URL. Discord then sends interactions to the Worker instead of a gateway connection, so the Node bot receives no commands while the endpoint is set.
6. Run `bun run register` in `discord-worker/` with the token, application ID and guild ID set, to publish `/summary` to that server.

An unsigned POST must answer `401 Bad request signature.`

## Voice notes and the Node bot

For Discord imports, run one persistent Node.js 22.18+ process for one Discord server, separate from the Next.js deployment. Discord voice requires an open gateway connection and outbound UDP.

1. Verify the staging project, then apply [0005_discord_notes.sql](../supabase/migrations/0005_discord_notes.sql) and [0006_knowledge.sql](../supabase/migrations/0006_knowledge.sql) in order after the website migrations. Existing notes default to MRG.
2. Create a dedicated [Discord application](https://discord.com/developers/applications). Enable Message Content Intent. Install it with `bot` and `applications.commands`, granting View Channel, Read Message History, Connect and Send Messages (including voice chat). Limit access to approved channels. Use Discord's integration settings to restrict command use and control API costs.
3. In `bot/`, copy `.env.example` to `.env` for local use or set the equivalent host secrets. Keep the legacy Supabase service-role JWT on the trusted worker only: it bypasses row-level security. Never put it in a public variable. Use a dedicated OpenAI project with spending alerts.
4. Run `bun install --frozen-lockfile`, `bun run check`, `bun run test`, then `bun run start`. Startup registers the five guild commands. Keep the worker running. Discord does not guarantee voice receive compatibility, so test with a real call after upgrades.

Set `MYSSP_CHANNEL_IDS` to the subset of approved voice or parent channel IDs for MYSSP. It does not grant access. All other approved channels default to MRG.

## OpenAI usage

One `OPENAI_API_KEY` covers audio transcription and summary generation. The worker sends only the current discussion, never the knowledge base. It combines summary and task extraction in one `gpt-6-luna` request at low reasoning effort, capped at 2,000 output tokens including reasoning and six tasks. Above 12,000 characters it keeps the opening and most recent portions and flags the gap. Speech stays on `gpt-4o-mini-transcribe`, because GPT-6 Luna does not accept audio.

On three synthetic sample discussions (two to eight runs each), a summary on `gpt-6-luna` cost $0.0002 to $0.0006, against $0.0004 to $0.0016 on the earlier `gpt-4.1-mini`. Turning reasoning off saves about $0.0001 more per call. In a two-run check on a discussion with more tasks than the six-item limit, it picked less important tasks once, while low reasoning picked the dated tasks both times. Treat these figures as a check, not a benchmark: the samples are small and made up. At OpenAI's list price, one hour of speech costs about $0.18 to transcribe, so audio, not the summary, drives the spend.

Concurrent identical requests share work. With Supabase available, `/summary` reuses the original Discord reply if the normalized text, title and project still match. Admin-added tasks and completion changes stay on the website. New extractions append tasks without reopening identical completed ones. Changes in task wording, owner or deadline can produce a new item. The dashboard does not use embeddings or model calls.

The [Omi action item model](https://github.com/BasedHardware/omi/blob/main/backend/models/action_item.py) and [conversation processor](https://github.com/BasedHardware/omi/blob/main/backend/utils/llm/conversation_processing.py) informed the source-linked tasks and structured extraction.

## Try it in staging

- Tell participants that OpenAI processes opted-in audio and selected thread text, who sees summaries, and how to opt out. Only approve channels where this sharing is appropriate. Voice summaries are visible to everyone who can read that voice channel's chat. Website admins can read all synced summaries, regardless of Discord permissions.
- In an approved voice channel, use `/join`, then `/consent` for each willing speaker. `/withdraw` removes that speaker's input before the call ends, but cannot recall submitted requests. Leaving preserves previous speech and resets consent. The host or a server manager in the same channel can use `/leave`. The bot also stops after two hours, on disconnect or when the room empties. An interrupted process loses unsaved work.
- Use `/summary` inside an approved public thread or forum post. It reads the latest 100 messages, skips bots and non-text content, and replies privately. Repeat after a new message and confirm the website updates the same note. Separate calls should appear as separate notes. Check that non-admin accounts cannot open the page.
- The worker keeps audio and transcripts in memory only. Supabase stores notes, tasks, project, Discord identifiers, timestamps, an input fingerprint and the bot reply until removed. Review provider retention policies before use. If sync fails, copy the Discord result. There is no offline retry queue.

To roll back, stop the worker, disable the Discord app and redeploy the previous website revision. Leave the protected table intact to preserve notes.

References: [discord.js recorder](https://github.com/discordjs/voice-examples/tree/main/examples/recorder) for receiving individual speakers and [discord-summarizer-bot](https://github.com/nybble16/discord-summarizer-bot) for on-demand summaries. This bot scopes summaries to one thread instead of scanning the server.
