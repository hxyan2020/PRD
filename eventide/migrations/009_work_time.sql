create table if not exists work_timer_state (
  owner_key text primary key,
  work_date date not null,
  status text not null default 'stopped',
  segment_started_at timestamptz,
  accrued_ms bigint not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists daily_work_time_journal (
  id text primary key,
  owner_key text not null,
  work_date date not null,
  total_ms bigint not null default 0,
  band text not null default 'green',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_key, work_date)
);

create index if not exists daily_work_time_owner_date_idx
  on daily_work_time_journal (owner_key, work_date desc);
