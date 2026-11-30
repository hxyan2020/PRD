"use client";

import { useEffect, useState } from "react";
import { AttachmentsPanel, uploadAttachmentFile, type PendingFile } from "./AttachmentsPanel";
import { CategoryPicker } from "./CategoryPicker";
import { SeverityPicker } from "./eventide-ui";
import { RichTextEditor } from "./RichTextEditor";
import { isBlankHtml, sanitizeHtml } from "@/lib/rich-text";
import { type Recurrence } from "@/lib/recurrence";
import type { CategoryRow, Severity } from "@/lib/types";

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
  heading?: string;
  submitLabel?: string;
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

export function TaskComposer({
  categories,
  today,
  busy,
  onBusy,
  onError,
  onToast,
  onCreated,
  heading = "Tasks",
  submitLabel = "Add task",
}: Props) {
  const [draft, setDraft] = useState<Draft>(() => emptyDraft(categories, today));
  const [pending, setPending] = useState<PendingFile[]>([]);

  useEffect(() => {
    setDraft((prev) => {
      if (categories.some((c) => c.slug === prev.category)) return prev;
      return { ...prev, category: categories[0]?.slug ?? prev.category };
    });
  }, [categories]);

  useEffect(() => {
    setDraft((prev) => (prev.dueDate ? prev : { ...prev, dueDate: today, repeatDate: today }));
  }, [today]);

  async function createTask() {
    onBusy(true);
    onError(null);
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "create",
          title: sanitizeHtml(draft.title),
          category: draft.category,
          severity: draft.severity,
          dueDate: draft.dueDate,
          dueTime: draft.dueTime || null,
          isBacklog: draft.isBacklog,
          beforeWork: draft.beforeWork,
          recurrence: draft.recurrence,
          repeatDate: draft.recurrence === "none" ? undefined : draft.repeatDate,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || "Task create failed.");
        return;
      }
      const taskId = json.task?.id as string | undefined;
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
      onToast(json.message || "Task added.");
      setDraft(emptyDraft(categories, today));
      await onCreated();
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
        ariaLabel="New task"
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
          <input
            type="date"
            value={draft.dueDate}
            onChange={(e) => setDraft({ ...draft, dueDate: e.target.value })}
          />
        </label>
        <label className="field">
          <span>Time</span>
          <input
            type="time"
            value={draft.dueTime}
            onChange={(e) => setDraft({ ...draft, dueTime: e.target.value })}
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
          <input
            type="date"
            value={draft.repeatDate}
            onChange={(e) => setDraft({ ...draft, repeatDate: e.target.value })}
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
        pending={pending}
        onPendingChange={setPending}
        busy={busy}
        onBusy={onBusy}
        onError={onError}
        onToast={onToast}
      />
      <button
        type="button"
        className="btn-primary"
        disabled={busy || isBlankHtml(draft.title)}
        onClick={() => void createTask()}
      >
        {busy ? "Saving…" : submitLabel}
      </button>
    </div>
  );
}
