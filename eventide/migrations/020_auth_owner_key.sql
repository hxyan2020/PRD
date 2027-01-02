-- Link password accounts to a journal owner_key so Cursor (passkey) users
-- can add a password without orphaning their existing data.
alter table auth_users
  add column if not exists owner_key text;

update auth_users
   set owner_key = 'local:email:' || id
 where owner_key is null or owner_key = '';

alter table auth_users
  alter column owner_key set not null;

create unique index if not exists auth_users_owner_key_idx
  on auth_users (owner_key);
