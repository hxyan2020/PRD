create table if not exists auth_users (
  id text primary key,
  email text not null unique,
  password_hash text not null,
  display_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists auth_users_email_lower_idx
  on auth_users (lower(email));

create table if not exists auth_sessions (
  id text primary key,
  user_id text not null references auth_users (id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists auth_sessions_user_idx
  on auth_sessions (user_id);

create index if not exists auth_sessions_expires_idx
  on auth_sessions (expires_at);
