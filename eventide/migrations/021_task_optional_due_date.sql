-- Backlog tasks the user ticked have no schedule: due date becomes optional.
alter table tasks alter column due_date drop not null;

-- Backlog is only for tasks the user ticked. Postponed / recurring rows that were
-- parked there return to the open lists (Upcoming or Due today by their due date).
update tasks
set is_backlog = false
where is_backlog = true
  and status = 'open'
  and (postpone_count > 0 or recurrence <> 'none');

-- Ticked backlog tasks created with the old auto-filled "today" date get no date.
update tasks
set due_date = null
where is_backlog = true
  and status = 'open'
  and recurrence = 'none'
  and postpone_count = 0
  and due_date = (created_at at time zone 'Asia/Singapore')::date;
