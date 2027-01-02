-- User-managed categories (slug stored on tasks.kind)
create table if not exists categories (
  id text primary key,
  owner_key text not null,
  slug text not null,
  label text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_key, slug)
);

create index if not exists categories_owner_sort_idx
  on categories (owner_key, sort_order, label);

-- Allow any category slug on tasks
alter table tasks drop constraint if exists tasks_kind_check;
