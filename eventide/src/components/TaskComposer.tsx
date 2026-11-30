"use client";

import { useEffect, useState } from "react";
import { AttachmentsPanel, uploadAttachmentFile, type PendingFile } from "./AttachmentsPanel";
import { CategoryPicker } from "./CategoryPicker";
import { SeverityPicker, TemporalInput } from "./duskline-ui";
import { RichTextEditor } from "./RichTextEditor";
import { isBlankHtml, sanitizeHtml } from "@/lib/rich-text";
import { type Recurrence } from "@/lib/recurrence";
import type { AttachmentMeta } from "@/lib/attachments";
import type { CategoryRow, Severity, Task } from "@/lib/types";

const TASK_SEVERITIES: Severity[] = ["P0", "P1", "P2", "P3"];

const RECURRENCE_OPTIONS: { value: Recurrence; label: string }[] = [
  { value: "none", label: "Does not repeat" },
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
];

type Draft = {
  title: string;
  category: string;
  severity: Severity;
  dueDate: string;
  dueTime: string;
  isBacklog: boolean;
  beforeWork: boolean;
  recurrence: Recurrence;
  repeatDate: string;
};

type Props = {
  categories: CategoryRow[];
  today: string;
  busy: boolean;
  onBusy: (v: boolean) => void;
  onError: (msg: string | null) => void;
  onToast: (msg: string) => void;
  onCreated: () => Promise<void>;
  /** Called after a successful create/update (not on attachment-only refresh). */
  onSaved?: () => void;
  heading?: string;
  submitLabel?: string;
  /** When set, composer updates this task instead of creating. */
  task?: Task | null;
  attachments?: AttachmentMeta[];
  onCancel?: () => void;
};

function emptyDraft(categories: CategoryRow[], today: string): Draft {
  return {
    title: "",
    category: categories[0]?.slug ?? "freedom",
    severity: "P1",
    dueDate: today,
    dueTime: "",
    isBacklog: false,
    beforeWork: false,
    recurrence: "none",
    repeatDate: today,
  };
}

function draftFromTask(task: Task, categories: CategoryRow[], today: string): Draft {
  const recurrence = (task.recurrence as Recurrence) || "none";
  return {
    title: task.title,
    category: categories.some((c) => c.slug === task.kind)
      ? task.kind
      : (categories[0]?.slug ?? task.kind),
    severity: task.severity,
    dueDate: String(task.due_date).slice(0, 10) || today,
    dueTime: task.due_time ? String(task.due_time).slice(0, 5) : "",
    isBacklog: Boolean(task.is_backlog),
    beforeWork: Boolean(task.before_work),
    recurrence,
    repeatDate: task.repeat_date ? String(task.repeat_date).slice(0, 10) : today,
  };
}

export function TaskComposer({
  categories,
  today,
  busy,
  onBusy,
  onError,
  onToast,
  onCreated,
  onSaved,
  heading = "Tasks",
  submitLabel = "Add task",
  task = null,
  attachments = [],
  onCancel,
}: Props) {
  const editing = Boolean(task);
  const [draft, setDraft] = useState<Draft>(() =>
    task ? draftFromTask(task, categories, today) : emptyDraft(categories, today),
  );
  const [pending, setPending] = useState<PendingFile[]>([]);

  useEffect(() => {
    if (task) {
      setDraft(draftFromTask(task, categories, today));
      setPending([]);
      return;
    }
    setDraft((prev) => {
      if (categories.some((c) => c.slug === prev.category)) return prev;
      return { ...prev, category: categories[0]?.slug ?? prev.category };
    });
  }, [task, categories, today]);

  useEffect(() => {
    if (task) return;
    setDraft((prev) => (prev.dueDate ? prev : { ...prev, dueDate: today, repeatDate: today }));
  }, [today, task]);

  async function saveTask() {
    onBusy(true);
    onError(null);
    try {
      const payload = {
        title: sanitizeHtml(draft.title),
        category: draft.category,
        severity: draft.severity,
        dueDate: draft.dueDate,
        dueTime: draft.dueTime || null,
        isBacklog: draft.isBacklog,
        beforeWork: draft.beforeWork,
        recurrence: draft.recurrence,
        repeatDate: draft.recurrence === "none" ? undefined : draft.repeatDate,
      };

      const res = await fetch("/api/tasks", {
        method: editing ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(
          editing
            ? { action: "update", id: task!.id, ...payload }
            : { action: "create", ...payload },
        ),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || (editing ? "Task update failed." : "Task create failed."));
        return;
      }
      const taskId = (json.task?.id as string | undefined) ?? task?.id;
      if (taskId && pending.length > 0) {
        for (const item of pending) {
          const uploaded = await uploadAttachmentFile({ file: item.file, taskId });
          if (!uploaded.ok) {
            onError(uploaded.error);
            break;
          }
          if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
        }
        setPending([]);
      }
      onToast(json.message || (editing ? "Task updated." : "Task added."));
      if (!editing) setDraft(emptyDraft(categories, today));
      await onCreated();
      onSaved?.();
    } finally {
      onBusy(false);
    }
  }

  return (
    <div className="task-composer manage-edit">
      {heading ? <h4>{heading}</h4> : null}
      <RichTextEditor
        value={draft.title}
        disabled={busy}
        placeholder="New task title"
        ariaLabel={editing ? "Edit task" : "New task"}
        onChange={(html) => setDraft({ ...draft, title: html })}
      />
      <CategoryPicker
        categories={categories}
        value={draft.category}
        disabled={busy}
        onChange={(slug) => setDraft({ ...draft, category: slug })}
      />
      <label className="field">
        <span>P level</span>
        <SeverityPicker
          value={draft.severity}
          options={TASK_SEVERITIES}
          onChange={(s) => setDraft({ ...draft, severity: s as Severity })}
          ariaLabel="P level"
        />
      </label>
      <div className="field-row">
        <label className="field">
          <span>Due date</span>
          <TemporalInput
            type="date"
            value={draft.dueDate}
            onValueChange={(dueDate) => setDraft({ ...draft, dueDate })}
          />
        </label>
        <label className="field">
          <span>Time</span>
          <TemporalInput
            type="time"
            value={draft.dueTime}
            onValueChange={(dueTime) => setDraft({ ...draft, dueTime })}
            aria-label="Due time"
          />
        </label>
      </div>
      <label className="field">
        <span>Repeats</span>
        <select
          value={draft.recurrence}
          onChange={(e) =>
            setDraft({
              ...draft,
              recurrence: e.target.value as Recurrence,
              repeatDate:
                e.target.value === "none" ? draft.repeatDate : draft.repeatDate || today,
            })
          }
        >
          {RECURRENCE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
      {draft.recurrence !== "none" ? (
        <label className="field">
          <span>
            {draft.recurrence === "daily"
              ? "Start / repeating date"
              : draft.recurrence === "weekly"
                ? "Repeating date (weekday)"
                : "Repeating date (day of month)"}
          </span>
          <TemporalInput
            type="date"
            value={draft.repeatDate}
            onValueChange={(repeatDate) => setDraft({ ...draft, repeatDate })}
          />
        </label>
      ) : null}
      <div className="check-row-group">
        <label className="check-row">
          <input
            type="checkbox"
            checked={draft.isBacklog}
            onChange={(e) => setDraft({ ...draft, isBacklog: e.target.checked })}
          />
          Save as backlog
        </label>
        <label className="check-row">
          <input
            type="checkbox"
            checked={draft.beforeWork}
            disabled={draft.isBacklog}
            onChange={(e) => setDraft({ ...draft, beforeWork: e.target.checked })}
          />
          Before work
        </label>
      </div>
      <AttachmentsPanel
        embedded
        compact
        taskId={task?.id ?? null}
        attachments={attachments}
        pending={pending}
        onPendingChange={setPending}
        immediate={Boolean(task?.id)}
        busy={busy}
        onBusy={onBusy}
        onError={onError}
        onToast={onToast}
        onChanged={() => void onCreated()}
      />
      <div className="cta-row">
        <button
          type="button"
          className="btn-primary"
          disabled={busy || isBlankHtml(draft.title)}
          onClick={() => void saveTask()}
        >
          {busy ? "Saving…" : editing ? "Save changes" : submitLabel}
        </button>
        {onCancel ? (
          <button type="button" className="btn-ghost" disabled={busy} onClick={onCancel}>
            {editing ? "Cancel" : "Close"}
          </button>
        ) : null}
      </div>
    </div>
  );
}
