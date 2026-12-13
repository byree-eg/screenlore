-- Screenlore optional database layer (Supabase / Postgres).
-- The site runs without this file; applying it enables accounts, cloud
-- watchlists and recommendation analytics.

create extension if not exists "pgcrypto";

-- Mirror of auth.users with public profile fields.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  locale text not null default 'en' check (locale in ('en', 'ar')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One taste profile per user, matching TasteProfile in src/lib/types.ts.
create table if not exists public.taste_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  genres text[] not null default '{}',
  media_type text not null default 'both' check (media_type in ('movie', 'tv', 'both')),
  era text check (era in ('new', 'classic', 'any')),
  liked_titles text[] not null default '{}',
  pace text check (pace in ('fast', 'slow', 'any')),
  twist boolean not null default false,
  mystery boolean not null default false,
  languages text[] not null default '{}',
  age_limit smallint,
  discovery text check (discovery in ('popular', 'hidden', 'any')),
  max_runtime smallint,
  moods text[] not null default '{}',
  updated_at timestamptz not null default now()
);

create table if not exists public.watchlist (
  user_id uuid not null references public.profiles (id) on delete cascade,
  media_id text not null,          -- "tmdb-550" / "tvmaze-82"
  media_type text not null check (media_type in ('movie', 'tv')),
  title text not null,
  poster text,
  year smallint,
  created_at timestamptz not null default now(),
  primary key (user_id, media_id)
);

create table if not exists public.ratings (
  user_id uuid not null references public.profiles (id) on delete cascade,
  media_id text not null,
  sentiment text not null check (sentiment in ('like', 'dislike', 'seen')),
  score smallint check (score between 1 and 10),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, media_id)
);

create table if not exists public.watch_history (
  id bigserial primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  media_id text not null,
  watched_at timestamptz not null default now()
);

-- Which recommendations were shown, and what happened next.
create table if not exists public.recommendation_events (
  id bigserial primary key,
  user_id uuid references public.profiles (id) on delete set null,
  anonymous_id text,
  media_id text not null,
  mode text not null default 'balanced',
  compatibility smallint not null check (compatibility between 0 and 100),
  shown_at timestamptz not null default now(),
  clicked boolean not null default false,
  saved boolean not null default false
);

create table if not exists public.sync_runs (
  id bigserial primary key,
  source text not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  items integer,
  ok boolean not null default false,
  message text
);

create table if not exists public.settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists watch_history_user_idx on public.watch_history (user_id, watched_at desc);
create index if not exists recommendation_events_media_idx on public.recommendation_events (media_id, shown_at desc);
create index if not exists watchlist_user_idx on public.watchlist (user_id, created_at desc);

-- Row level security: users only touch their own rows.
alter table public.profiles enable row level security;
alter table public.taste_profiles enable row level security;
alter table public.watchlist enable row level security;
alter table public.ratings enable row level security;
alter table public.watch_history enable row level security;
alter table public.recommendation_events enable row level security;
alter table public.sync_runs enable row level security;
alter table public.settings enable row level security;

create policy "profiles self access" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "taste self access" on public.taste_profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "watchlist self access" on public.watchlist
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "ratings self access" on public.ratings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "history self access" on public.watch_history
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Analytics rows may be inserted by the API (service role) and read by their owner.
create policy "events self read" on public.recommendation_events
  for select using (auth.uid() = user_id);

-- Sync runs and settings are service-role only; no public policies are added.

-- Keep profiles in step with new auth users.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, locale)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)), 'en')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
