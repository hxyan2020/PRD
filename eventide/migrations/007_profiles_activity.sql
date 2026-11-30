create table if not exists profiles (
  owner_key text primary key,
  display_name text not null default '',
  email text not null default '',
  identity_sub text not null default '',
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  visit_count integer not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists activity_log (
  id text primary key,
  owner_key text not null,
  action text not null,
  summary text not null default '',
  detail_json text not null default '{}',
  created_at timestamptz not null default now()
);

create index if not exists activity_log_owner_created_idx
  on activity_log (owner_key, created_at desc);
