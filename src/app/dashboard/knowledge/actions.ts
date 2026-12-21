"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

function field(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function actionFields(form: FormData) {
  return { task: field(form, "task"), owner: field(form, "owner"), due: field(form, "due") };
}

function result(error: { code: string } | null) {
  if (error?.code === "23505") return "This action already exists on the note.";
  if (error?.code === "23514") return "Check the length of your note and action fields.";
  if (error) return "Could not save changes. Refresh the page and try again.";
  revalidatePath("/dashboard/knowledge");
  return null;
}

// Use the signed-in user's session for every write. RLS checks admin access even
// when a caller invokes an action directly instead of visiting the dashboard.
export async function createNote(form: FormData) {
  const project = field(form, "project");
  const title = field(form, "title");
  const summary = field(form, "summary");
  const action = actionFields(form);
  if (!title || !summary || !["MRG", "MYSSP"].includes(project)) return "Choose a project and enter a title and note.";
  if (!action.task && (action.owner || action.due)) return "Enter a task for the owner or due date.";
  const db = await createClient();
  const { error } = await db.rpc("create_knowledge_note", { project, title, summary, ...action });
  return result(error);
}

export async function addAction(form: FormData) {
  const action = actionFields(form);
  if (!action.task) return "Enter a task.";
  const db = await createClient();
  const { error } = await db.from("knowledge_actions").insert({ note_id: field(form, "note_id"), ...action });
  return result(error);
}

export async function setDone(id: string, done: boolean) {
  if (typeof id !== "string" || typeof done !== "boolean") return "Invalid action.";
  const db = await createClient();
  const { error } = await db.from("knowledge_actions").update({ done }).eq("id", id).select("id").single();
  return result(error);
}
