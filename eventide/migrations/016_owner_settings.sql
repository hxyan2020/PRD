create table if not exists owner_settings (
  owner_key text primary key,
  score_weights jsonb not null default '{"must_do":10,"P0":8,"P1":5,"P2":3,"P3":1}'::jsonb,
  gratitude_morning_days jsonb not null default '{"P0":28,"P1":21,"P2":14,"P3":7,"P4":1}'::jsonb,
  updated_at timestamptz not null default now()
);
