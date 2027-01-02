create table if not exists worries (
  id text primary key,
  owner_key text not null,
  title text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists worries_owner_updated_idx
  on worries (owner_key, updated_at desc);

create table if not exists worry_notes (
  id text primary key,
  owner_key text not null,
  worry_id text not null references worries (id) on delete cascade,
  kind text not null check (kind in ('can_do', 'out_of_control')),
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists worry_notes_worry_idx
  on worry_notes (owner_key, worry_id, kind, created_at asc);
