alter table tasks
  add column if not exists recurrence text not null default 'none';

alter table tasks
  add column if not exists repeat_date date;

alter table tasks
  add column if not exists series_id text;

create index if not exists tasks_owner_series_idx
  on tasks (owner_key, series_id);
