-- ============================================================
-- Profiles (auto-created via trigger on auth.users insert)
-- ============================================================
create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  full_name  text,
  club_name  text,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- ============================================================
-- Players
-- ============================================================
create table if not exists public.players (
  id         uuid primary key default gen_random_uuid(),
  coach_id   uuid not null references auth.users(id) on delete cascade,
  name       text not null,
  position   text not null check (position in ('GK', 'DEF', 'MID', 'FWD')),
  skill      smallint not null check (skill between 1 and 10),
  notes      text,
  is_active  boolean not null default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.players enable row level security;

create policy "coaches manage own players"
  on public.players for all
  using (auth.uid() = coach_id)
  with check (auth.uid() = coach_id);

-- ============================================================
-- Splits (a saved team-balancing session)
-- ============================================================
create table if not exists public.splits (
  id         uuid primary key default gen_random_uuid(),
  coach_id   uuid not null references auth.users(id) on delete cascade,
  label      text,
  num_teams  smallint not null,
  created_at timestamptz default now()
);

alter table public.splits enable row level security;

create policy "coaches manage own splits"
  on public.splits for all
  using (auth.uid() = coach_id)
  with check (auth.uid() = coach_id);

-- ============================================================
-- Split Assignments (which player is on which team)
-- ============================================================
create table if not exists public.split_assignments (
  id          uuid primary key default gen_random_uuid(),
  split_id    uuid not null references public.splits(id) on delete cascade,
  player_id   uuid not null references public.players(id) on delete cascade,
  team_number smallint not null,
  unique (split_id, player_id)
);

alter table public.split_assignments enable row level security;

create policy "coaches manage own split assignments"
  on public.split_assignments for all
  using (
    auth.uid() = (select coach_id from public.splits where id = split_id)
  )
  with check (
    auth.uid() = (select coach_id from public.splits where id = split_id)
  );

-- ============================================================
-- Sessions (scaffolded — no UI yet)
-- ============================================================
create table if not exists public.training_sessions (
  id         uuid primary key default gen_random_uuid(),
  coach_id   uuid not null references auth.users(id) on delete cascade,
  title      text not null,
  date       date,
  split_id   uuid references public.splits(id),
  notes      text,
  created_at timestamptz default now()
);

alter table public.training_sessions enable row level security;

create policy "coaches manage own training sessions"
  on public.training_sessions for all
  using (auth.uid() = coach_id)
  with check (auth.uid() = coach_id);

-- ============================================================
-- Exercises (scaffolded — no UI yet)
-- ============================================================
create table if not exists public.exercises (
  id          uuid primary key default gen_random_uuid(),
  coach_id    uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  description text,
  category    text,
  created_at  timestamptz default now()
);

alter table public.exercises enable row level security;

create policy "coaches manage own exercises"
  on public.exercises for all
  using (auth.uid() = coach_id)
  with check (auth.uid() = coach_id);

-- ============================================================
-- Trigger: auto-create profile on signup
-- ============================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', '')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- Auto-update updated_at on players
-- ============================================================
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_players_updated_at on public.players;
create trigger set_players_updated_at
  before update on public.players
  for each row execute procedure public.set_updated_at();
