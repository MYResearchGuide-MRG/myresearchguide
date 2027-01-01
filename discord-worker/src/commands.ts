// The slash commands scripts/register.ts uploads to Discord.
// src/index.ts answers "summary"; any other command name would only be registered.
export const commands = [
  {
    name: "summary",
    description: "Summarize the latest 100 thread messages with OpenAI and save them to the MRG knowledge base",
  },
];
