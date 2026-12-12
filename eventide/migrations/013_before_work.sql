alter table tasks
  add column if not exists before_work boolean not null default false;

create index if not exists tasks_owner_before_work_idx
  on tasks (owner_key, before_work, status);
