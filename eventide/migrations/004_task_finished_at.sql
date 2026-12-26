alter table tasks
  add column if not exists finished_at timestamptz;

create index if not exists tasks_owner_finished_idx
  on tasks (owner_key, finished_at desc);
