create table if not exists source_health (
  source_id text primary key,
  status text not null default 'unknown',
  http_status integer,
  latency_ms integer,
  checked_at timestamptz not null default now(),
  last_success_at timestamptz,
  detail text not null default ''
);

create index if not exists source_health_checked_idx on source_health (checked_at desc);
