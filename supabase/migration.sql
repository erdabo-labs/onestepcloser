-- onestepcloser migration
-- Run this against your existing Supabase project
-- All tables prefixed with dg_ to avoid collisions

create table dg_daily_logs (
  id uuid default gen_random_uuid() primary key,
  date date not null unique,
  water int default 0,
  created_at timestamptz default now()
);

create table dg_walks (
  id uuid default gen_random_uuid() primary key,
  date date not null references dg_daily_logs(date),
  duration int not null, -- minutes
  feeling text, -- '😫' | '😐' | '🙂' | '💪'
  logged_at timestamptz default now()
);

create table dg_meals (
  id uuid default gen_random_uuid() primary key,
  date date not null references dg_daily_logs(date),
  slot text not null, -- 'morning' | 'midday' | 'evening' | 'snack'
  note text not null,
  logged_at timestamptz default now()
);

create table dg_weight (
  id uuid default gen_random_uuid() primary key,
  weight numeric(5,1) not null, -- e.g., 245.5
  logged_at timestamptz default now()
);

create table dg_settings (
  id uuid default gen_random_uuid() primary key,
  key text not null unique,
  value text not null
);

-- Indexes
create index idx_dg_walks_date on dg_walks(date);
create index idx_dg_meals_date on dg_meals(date);
create index idx_dg_weight_logged on dg_weight(logged_at);

-- Default settings
insert into dg_settings (key, value) values ('water_goal', '8');
insert into dg_settings (key, value) values ('weight_unit', 'lbs');
