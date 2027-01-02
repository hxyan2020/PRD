create table if not exists journal_entries (
  id text primary key,
  owner_key text not null,
  entry_date date not null,
  work_text text not null default '',
  finance_text text not null default '',
  gratitude_text text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_key, entry_date)
);

create table if not exists tasks (
  id text primary key,
  owner_key text not null,
  kind text not null check (kind in ('work', 'finance')),
  title text not null,
  severity text not null check (severity in ('P0', 'P1', 'P2', 'P3')),
  due_date date not null,
  postpone_count integer not null default 0,
  must_do boolean not null default false,
  status text not null default 'open' check (status in ('open', 'done')),
  journal_entry_id text references journal_entries (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tasks_owner_due_idx on tasks (owner_key, due_date, status);
create index if not exists journal_owner_date_idx on journal_entries (owner_key, entry_date desc);
