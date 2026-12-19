create table if not exists attachments (
  id text primary key,
  owner_key text not null,
  journal_entry_id text references journal_entries (id) on delete cascade,
  task_id text references tasks (id) on delete cascade,
  filename text not null,
  mime_type text not null,
  byte_size integer not null check (byte_size >= 0),
  data bytea not null,
  created_at timestamptz not null default now(),
  constraint attachments_one_parent check (
    (journal_entry_id is not null and task_id is null)
    or (journal_entry_id is null and task_id is not null)
  )
);

create index if not exists attachments_owner_journal_idx
  on attachments (owner_key, journal_entry_id);

create index if not exists attachments_owner_task_idx
  on attachments (owner_key, task_id);
