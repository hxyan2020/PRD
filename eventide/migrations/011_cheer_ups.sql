create table if not exists cheer_ups (
  id text primary key,
  owner_key text not null,
  title text not null,
  why_text text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists cheer_ups_owner_updated_idx
  on cheer_ups (owner_key, updated_at desc);
