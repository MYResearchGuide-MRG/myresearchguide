create table public.discord_notes (
  id text primary key,
  guild_id text not null,
  channel_id text not null,
  kind text not null check (kind in ('thread', 'voice')),
  title text not null,
  summary text not null check (length(summary) between 1 and 2000),
  updated_at timestamptz not null default now()
);

alter table public.discord_notes enable row level security;
revoke all on public.discord_notes from public, anon, authenticated;
grant select on public.discord_notes to authenticated;
grant select, insert, update on public.discord_notes to service_role;
create policy discord_notes_admin_read on public.discord_notes
  for select to authenticated using ((select public.is_admin()));
