"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, CalendarDays, FileText, Hash, ListChecks, Mic, Plus, Search, UserRound } from "lucide-react";
import Markdown from "react-markdown";
import { addAction, createNote, setDone } from "./actions";

export type Note = {
  id: string;
  project: "MRG" | "MYSSP";
  title: string;
  summary: string;
  updated_at: string;
  kind: "voice" | "thread" | "manual";
  guild_id: string | null;
  channel_id: string | null;
  knowledge_actions: { id: string; task: string; owner: string; due: string; done: boolean }[];
};

type Action = Note["knowledge_actions"][number];
const projects: Note["project"][] = ["MRG", "MYSSP"];
const sources = { voice: Mic, thread: Hash, manual: FileText };
const day = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });
const clock = new Intl.DateTimeFormat("en-GB", { timeStyle: "short", timeZone: "UTC" });
const primary = "!inline-flex !items-center !justify-center !gap-1.5 !rounded-xl !bg-white !text-zinc-950 !font-medium !px-4 !py-2.5 hover:!bg-zinc-200 disabled:!opacity-60";
const field = "!block !w-full !mt-1.5 !rounded-lg !border !border-zinc-700 !bg-zinc-950 !px-3 !py-2 !text-white focus:!border-zinc-400";
const tab = "!flex !items-center !gap-2 !border-b-2 !border-transparent !py-3 !text-zinc-400 hover:!text-white aria-pressed:!text-white aria-pressed:!border-white";

function Project({ project }: Pick<Note, "project">) {
  return <span className={project === "MRG" ? "!text-teal-300" : "!text-sky-300"}>{project}</span>;
}

function ActionRow({ action, source }: { action: Action; source?: React.ReactNode }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    setPending(true);
    setError(null);
    try {
      setError(await setDone(action.id, !action.done));
    } catch {
      setError("Could not update this action. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="!py-2.5">
      <label className={`!flex !items-start !gap-3 !cursor-pointer ${pending ? "!opacity-60" : ""}`}>
        <input type="checkbox" checked={action.done} disabled={pending} onChange={toggle}
          className="!mt-0.5 !h-4 !w-4 !shrink-0 !accent-teal-300" />
        <span className={action.done ? "!line-through !text-zinc-400" : ""}>{action.task}</span>
      </label>
      {(action.owner || action.due || source) && (
        <div className="!mt-1.5 !ml-7 !flex !flex-wrap !items-center !gap-x-4 !gap-y-1 !text-xs !text-zinc-400">
          {action.owner && <span className="!inline-flex !items-center !gap-1"><UserRound aria-hidden size={13} />{action.owner}</span>}
          {action.due && <span className="!inline-flex !items-center !gap-1"><CalendarDays aria-hidden size={13} />Due {action.due}</span>}
          {source}
        </div>
      )}
      {error && <p role="alert" className="!ml-7 !mt-2 !text-red-300">{error}</p>}
    </div>
  );
}

function Editor({ note, project, close }: {
  note: Note | "new";
  project: Note["project"];
  close: (saved: boolean) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [includeTask, setIncludeTask] = useState(note !== "new");

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending(true);
    setError(null);
    try {
      const message = await (note === "new" ? createNote(data) : addAction(data));
      if (message) setError(message);
      else close(true);
    } catch {
      setError("Could not save. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="editor-heading" onCancel={(event) => {
      event.preventDefault();
      if (!pending) close(false);
    }} className="!m-auto !w-[calc(100%-2rem)] !max-w-lg !rounded-2xl !border !border-zinc-700 !bg-zinc-900 !p-5 sm:!p-7 !text-white backdrop:!bg-black/70">
      <h2 id="editor-heading" className="!text-xl !font-semibold !mb-4">{note === "new" ? "New note" : "Add action item"}</h2>
      <form onSubmit={submit}>
        <fieldset disabled={pending} className="!space-y-4 !text-zinc-300">
          {note === "new" ? (
            <>
              <label className="!block">Project
                <select name="project" defaultValue={project} className={field}>
                  {projects.map((name) => <option key={name}>{name}</option>)}
                </select>
              </label>
              <label className="!block">Title<input name="title" required maxLength={200} className={field} /></label>
              <label className="!block">Summary<textarea name="summary" required maxLength={20000} rows={5} className={field} /></label>
              <label className="!flex !items-center !gap-2 !cursor-pointer">
                <input type="checkbox" checked={includeTask} onChange={(event) => setIncludeTask(event.target.checked)} />
                Add an action item
              </label>
            </>
          ) : (
            <>
              <input type="hidden" name="note_id" value={note.id} />
              <p><Project project={note.project} /> · {note.title}</p>
            </>
          )}
          {includeTask && (
            <>
              <label className="!block">Task<input name="task" required maxLength={500} className={field} /></label>
              <div className="!grid sm:!grid-cols-2 !gap-4">
                <label>Owner (optional)<input name="owner" maxLength={200} className={field} /></label>
                <label>Due (optional)<input name="due" maxLength={200} placeholder="e.g. Friday" className={field} /></label>
              </div>
            </>
          )}
          {error && <p role="alert" className="!text-red-300">{error}</p>}
          <div className="!flex !items-center !justify-end !gap-5 !pt-2">
            <button type="button" onClick={() => close(false)} className="hover:!text-white">Cancel</button>
            <button type="submit" className={primary}>{pending ? "Saving…" : note === "new" ? "Save note" : "Add action item"}</button>
          </div>
        </fieldset>
      </form>
    </dialog>
  );
}

export default function Knowledge({ notes }: { notes: Note[] }) {
  const [project, setProject] = useState<Note["project"] | "All">("All");
  const [search, setSearch] = useState("");
  const [actionsView, setActionsView] = useState(false);
  const [editor, setEditor] = useState<Note | "new" | null>(null);
  const router = useRouter();
  useEffect(() => {
    function refresh() {
      if (!document.hidden) router.refresh();
    }
    const interval = window.setInterval(refresh, 30_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router]);

  const query = search.trim().toLowerCase();
  const matches = (...parts: string[]) => parts.some((part) => part.toLowerCase().includes(query));
  const visible = notes
    .filter((note) => project === "All" || note.project === project)
    .flatMap((note) => {
      const noteMatches = matches(note.title, note.summary, note.kind, note.project);
      const matchingActions = noteMatches
        ? note.knowledge_actions
        : note.knowledge_actions.filter(({ task, owner, due }) => matches(task, owner, due));
      if (!noteMatches && !matchingActions.length) return [];
      return [{ note, matchingActions, date: day.format(new Date(note.updated_at)) }];
    });
  const actions = visible.flatMap(({ note, matchingActions }) => matchingActions.map((action) => ({ note, action })));
  const open = actions.filter(({ action }) => !action.done);
  const completed = actions.filter(({ action }) => action.done);

  function showSource(id: string) {
    setActionsView(false);
    requestAnimationFrame(() => document.getElementById(`note-${id}`)?.focus());
  }

  return (
    <section className="!max-w-5xl !mx-auto !px-4 md:!px-8 !py-10 md:!py-14 !text-sm [overflow-wrap:anywhere] [color-scheme:dark]">
      <h1 className="!font-serif !text-4xl md:!text-5xl !font-bold !tracking-tight !mb-2">Knowledge base</h1>
      <p className="!text-zinc-400 !mb-8">Notes and action items from MRG and MYSSP, newest updates first.</p>
      <div className="!flex !items-center !gap-2 sm:!gap-3">
        <label className="!flex !flex-1 !min-w-0 !items-center !gap-2 !rounded-xl !border !border-zinc-800 !bg-zinc-900/50 !px-3 !py-2.5 focus-within:!border-zinc-400">
          <Search size={16} aria-hidden className="!shrink-0 !text-zinc-400" />
          <input type="search" aria-label="Search notes, actions and owners" placeholder="Search notes and tasks"
            value={search} onChange={(event) => setSearch(event.target.value)}
            className="!w-full !min-w-0 !bg-transparent !text-white !outline-none" />
        </label>
        <button className={primary} onClick={() => setEditor("new")}><Plus size={16} aria-hidden />New note</button>
      </div>
      <div className="!flex !flex-wrap-reverse !items-center !justify-between !gap-x-6 !gap-y-2 !mt-5 !border-b !border-zinc-800">
        <div className="!flex !gap-5">
          <button aria-pressed={!actionsView} className={tab} onClick={() => setActionsView(false)}>Notes <span className="!text-zinc-400">{visible.length}</span></button>
          <button aria-pressed={actionsView} className={tab} onClick={() => setActionsView(true)}>Action items <span aria-label={`${open.length} open`} className="!text-zinc-400">{open.length}</span></button>
        </div>
        <div role="group" aria-label="Filter by project" className="!flex !gap-1">
          {(["All", ...projects] as const).map((name) => (
            <button key={name} aria-pressed={name === project} onClick={() => setProject(name)}
              className="!rounded-lg !px-3 !py-2 !text-zinc-400 hover:!text-white aria-pressed:!bg-zinc-800 aria-pressed:!text-white">{name}</button>
          ))}
        </div>
      </div>
      {(actionsView ? actions : visible).length === 0 ? (
        <div role="status" className="!py-16 !text-center !text-zinc-400">
          {actionsView ? <ListChecks className="!mx-auto !mb-3" aria-hidden /> : <FileText className="!mx-auto !mb-3" aria-hidden />}
          {query ? "No matches. Try another search." : actionsView ? "No action items yet. Add one to a note to track it here." : "No notes yet. Create a note or capture a Discord conversation."}
        </div>
      ) : actionsView ? (
        [open, completed].map((group) => group.length > 0 && (
          <section key={group === open ? "open" : "done"} className="!mt-7">
            <h2 className="!font-semibold !mb-2">{group === open ? "Open" : "Completed"} · {group.length}</h2>
            <div className="!divide-y !divide-zinc-800">
              {group.map(({ note, action }) => (
                <ActionRow key={action.id} action={action} source={
                  <button className="!text-left hover:!underline hover:!text-white" onClick={() => showSource(note.id)}>
                    <Project project={note.project} /> · {note.title} <ArrowUpRight className="!inline" size={13} aria-hidden />
                  </button>
                } />
              ))}
            </div>
          </section>
        ))
      ) : visible.map(({ note, date }, index) => {
        const Icon = sources[note.kind];
        return (
          <div key={note.id}>
            {visible[index - 1]?.date !== date && <h2 className="!mt-8 !mb-3 !font-medium !text-zinc-300">{date}</h2>}
            <article id={`note-${note.id}`} tabIndex={-1} className="!scroll-mt-36 !mb-4 !rounded-2xl !border !border-zinc-800 !bg-zinc-900/50 !px-5 !pt-5 !pb-3 md:!px-7 md:!pt-6 focus:!border-zinc-400">
              <div className="!flex !flex-wrap !items-center !gap-x-4 !gap-y-2 !text-xs !text-zinc-400 !mb-3">
                <Project project={note.project} />
                <span className="!inline-flex !items-center !gap-1.5 !capitalize"><Icon size={14} aria-hidden />{note.kind}</span>
                <time dateTime={note.updated_at}>{clock.format(new Date(note.updated_at))} UTC</time>
                {note.guild_id && note.channel_id && (
                  <a href={`https://discord.com/channels/${note.guild_id}/${note.channel_id}`} target="_blank" rel="noopener noreferrer"
                    className="!inline-flex !items-center !gap-1 sm:!ml-auto !text-zinc-300 hover:!text-white !no-underline hover:!underline">
                    Open in Discord <ArrowUpRight size={14} aria-hidden />
                  </a>
                )}
              </div>
              <h3 className="!text-xl !font-bold !tracking-tight !mb-2">{note.title}</h3>
              <div className="!leading-6 !text-zinc-300 !space-y-2 [&_ul]:!list-disc [&_ol]:!list-decimal [&_li]:!ml-5 [&_pre]:!whitespace-pre-wrap [&_p]:!whitespace-pre-line [&_a]:!underline">
                <Markdown skipHtml disallowedElements={["img"]}>{note.summary}</Markdown>
              </div>
              <div className="!mt-4 !pt-1 !border-t !border-zinc-800">
                {note.knowledge_actions.map((action) => <ActionRow key={action.id} action={action} />)}
                <button onClick={() => setEditor(note)} className="!flex !items-center !gap-1.5 !py-2 !text-zinc-400 hover:!text-white"><Plus aria-hidden size={15} />Add action item</button>
              </div>
            </article>
          </div>
        );
      })}
      {editor && <Editor note={editor} project={project === "All" ? "MRG" : project} close={(saved) => {
        if (saved && editor === "new") {
          setActionsView(false);
          setSearch("");
          setProject("All");
        }
        setEditor(null);
      }} />}
    </section>
  );
}
