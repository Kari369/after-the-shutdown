-- Shared votes and community reports for After the Shutdown.
-- Paste this into the SQL editor of a new Supabase project and press Run.

create table public.issues (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 8 and 140),
  details text not null check (char_length(details) between 20 and 2000),
  place text not null check (char_length(place) between 2 and 120),
  country text not null check (char_length(country) between 2 and 60),
  topic text not null check (char_length(topic) <= 40),
  since date,
  source text not null default '' check (source = '' or source ~ '^https?://'),
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

-- Notes people add to an issue. They also wait for your team to approve them.
create table public.updates (
  id uuid primary key default gen_random_uuid(),
  item text not null check (char_length(item) <= 60),
  body text not null check (char_length(body) between 10 and 600),
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

-- A vote for an issue uses its id. "This affects me" uses the same id with me- in front.
create table public.votes (
  item text not null check (char_length(item) <= 60),
  voter uuid not null,
  created_at timestamptz not null default now(),
  primary key (item, voter) -- one vote per browser for each case
);

alter table public.issues enable row level security;
alter table public.updates enable row level security;
alter table public.votes enable row level security;
revoke all on public.issues, public.updates, public.votes from anon, authenticated;

-- Visitors can send a report, but it stays hidden until your team sets "approved" to true.
grant select on public.issues to anon;
grant insert (title, details, place, country, topic, since, source) on public.issues to anon;
create policy "Read approved reports" on public.issues for select to anon using (approved);
create policy "Send a report" on public.issues for insert to anon with check (approved = false);

grant select on public.updates to anon;
grant insert (item, body) on public.updates to anon;
create policy "Read approved notes" on public.updates for select to anon using (approved);
create policy "Send a note" on public.updates for insert to anon with check (approved = false);

-- Visitors can vote, but nobody can read who voted. They only see the totals.
grant insert (item, voter) on public.votes to anon;
create policy "Vote" on public.votes for insert to anon with check (true);

-- This view skips the row rules on purpose, because it only returns totals.
create view public.vote_totals as
  select item, count(*)::int as total from public.votes group by item;
revoke all on public.vote_totals from anon, authenticated;
grant select on public.vote_totals to anon;