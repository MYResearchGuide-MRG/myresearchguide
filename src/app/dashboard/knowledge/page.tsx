import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Knowledge, { type Note } from "./Knowledge";

export const metadata = {
  title: "Knowledge base | MYResearchGuide",
};

export default async function KnowledgePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.role !== "admin") redirect("/dashboard");

  // Fetch past Supabase's row limit so search includes older notes.
  const notes: Note[] = [];
  const batchSize = 500;
  for (;;) {
    const { data, error } = await supabase
      .from("discord_notes")
      .select("id, project, guild_id, channel_id, kind, title, summary, updated_at, knowledge_actions(id, task, owner, due, done)")
      .order("updated_at", { ascending: false })
      .order("id")
      .order("created_at", { referencedTable: "knowledge_actions" })
      .range(notes.length, notes.length + batchSize - 1)
      .overrideTypes<Note[], { merge: false }>();
    if (error) throw new Error("Could not load the knowledge base.");
    notes.push(...data);
    if (data.length < batchSize) break;
  }

  return <Knowledge notes={notes} />;
}
