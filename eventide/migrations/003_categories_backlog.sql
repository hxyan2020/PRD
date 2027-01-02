alter table tasks drop constraint if exists tasks_kind_check;

update tasks set kind = 'work_learn' where kind = 'work';
update tasks set kind = 'freedom' where kind = 'finance';

alter table tasks
  add constraint tasks_kind_check
  check (kind in ('freedom', 'work_learn', 'relationship', 'health', 'experience'));

alter table tasks
  add column if not exists is_backlog boolean not null default false;

create index if not exists tasks_owner_category_backlog_idx
  on tasks (owner_key, kind, is_backlog, status);
