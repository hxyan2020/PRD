alter table cheer_ups
  add column if not exists new_to_try boolean not null default false;

create index if not exists cheer_ups_owner_new_to_try_idx
  on cheer_ups (owner_key, new_to_try, updated_at desc);
