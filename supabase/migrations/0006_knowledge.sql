alter table public.discord_notes
  add column project text not null default 'MRG' check (project in ('MRG', 'MYSSP')),
  add column input_hash text,
  add column discord_copy text,
  alter column guild_id drop not null,
  alter column channel_id drop not null,
  alter column id set default gen_random_uuid()::text,
  drop constraint discord_notes_kind_check,
  drop constraint discord_notes_summary_check,
  add check (length(btrim(title)) between 1 and 200),
  add check (length(btrim(summary)) between 1 and 20000),
  add check ((kind = 'manual' and guild_id is null and channel_id is null)
          or (kind in ('voice', 'thread') and guild_id is not null and channel_id is not null));

grant insert (project, kind, title, summary) on public.discord_notes to authenticated;
create policy manual_note_admin_insert on public.discord_notes for insert to authenticated
  with check (kind = 'manual' and (select public.is_admin()));

create table public.knowledge_actions (
  id uuid primary key default gen_random_uuid(),
  note_id text not null references public.discord_notes(id) on delete cascade,
  task text not null check (length(btrim(task)) between 1 and 500),
  owner text not null default '' check (length(owner) <= 200),
  due text not null default '' check (length(due) <= 200),
  done boolean not null default false,
  created_at timestamptz not null default now()
);

-- A re-summary can repeat tasks. Never reset completion or replace a human edit.
create unique index knowledge_action_identity on public.knowledge_actions
  (note_id, lower(btrim(task)), lower(btrim(owner)), lower(btrim(due)));
alter table public.knowledge_actions enable row level security;
revoke all on public.knowledge_actions from public, anon, authenticated;
grant select, insert (note_id, task, owner, due), update (done) on public.knowledge_actions to authenticated;
grant select, insert on public.knowledge_actions to service_role;
create policy knowledge_actions_admin on public.knowledge_actions to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Save the source and tasks together so a cache hit never hides a failed task write.
create function public.save_discord_note(note jsonb, items jsonb) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.discord_notes (id, guild_id, channel_id, title, kind, project, summary, input_hash, discord_copy)
  values (note->>'id', note->>'guild_id', note->>'channel_id', note->>'title', note->>'kind',
          note->>'project', note->>'summary', note->>'input_hash', note->>'discord_copy')
  on conflict (id) do update set title = excluded.title, project = excluded.project,
    summary = excluded.summary, input_hash = excluded.input_hash,
    discord_copy = excluded.discord_copy, updated_at = now();

  insert into public.knowledge_actions (note_id, task, owner, due)
  select note->>'id', task, owner, due from jsonb_to_recordset(items) as a(task text, owner text, due text)
  on conflict do nothing;
end;
$$;
revoke execute on function public.save_discord_note(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.save_discord_note(jsonb, jsonb) to service_role;

create function public.create_knowledge_note(project text, title text, summary text, task text, owner text, due text)
returns void language plpgsql security invoker set search_path = '' as $$
declare new_id text;
begin
  insert into public.discord_notes (project, kind, title, summary)
  values (project, 'manual', title, summary) returning id into new_id;
  if task <> '' then
    insert into public.knowledge_actions (note_id, task, owner, due) values (new_id, task, owner, due);
  end if;
end;
$$;
revoke execute on function public.create_knowledge_note(text,text,text,text,text,text) from public, anon;
grant execute on function public.create_knowledge_note(text,text,text,text,text,text) to authenticated;
