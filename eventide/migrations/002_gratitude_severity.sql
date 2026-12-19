alter table journal_entries
  add column if not exists gratitude_severity text not null default 'P2'
    check (gratitude_severity in ('P0', 'P1', 'P2', 'P3', 'P4'));

create index if not exists journal_gratitude_active_idx
  on journal_entries (owner_key, entry_date desc, gratitude_severity);
