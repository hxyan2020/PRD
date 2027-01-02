create table if not exists daily_score_journal (
  id text primary key,
  owner_key text not null,
  score_date date not null,
  score integer not null check (score >= 0 and score <= 100),
  band text not null check (band in ('red', 'yellow', 'green')),
  earned integer not null default 0,
  possible integer not null default 0,
  completed_count integer not null default 0,
  open_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_key, score_date)
);

create index if not exists daily_score_journal_owner_date_idx
  on daily_score_journal (owner_key, score_date desc);
