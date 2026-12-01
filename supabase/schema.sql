-- We should run this in the Supabase SQL editor.

create table public.rides (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  topic_id text not null,
  subtopic text not null check (char_length(subtopic) between 1 and 80),
  score int not null,
  total int not null check (total between 1 and 10),
  reflection text not null default '' check (char_length(reflection) <= 4000),
  -- Points are computed by the database so the client cannot pick its own.
  perfect boolean generated always as (score = total) stored,
  points int generated always as (
    50 + score * 10
    + case when char_length(btrim(reflection)) > 0 then 20 else 0 end
    + case when score = total then 30 else 0 end
  ) stored,
  created_at timestamptz not null default now(),
  check (score between 0 and total)
);

alter table public.rides enable row level security;
create policy "read own rides" on public.rides for select using (auth.uid() = user_id);
create policy "insert own rides" on public.rides for insert with check (auth.uid() = user_id);

-- Generated sessions are cached by topic + subtopic. No policies = only the
-- server (service role) can read or write it.
create table public.content_cache (
  key text primary key,
  content jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.content_cache enable row level security;
