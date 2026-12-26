-- Allow multiple gratitude notes on the same SGT day (each save inserts a row).
alter table journal_entries drop constraint if exists journal_entries_owner_key_entry_date_key;

create index if not exists journal_owner_date_created_idx
  on journal_entries (owner_key, entry_date desc, created_at desc);
