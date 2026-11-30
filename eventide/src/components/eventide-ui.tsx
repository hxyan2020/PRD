"use client";

import { useEffect, useState } from "react";
import type { AttachmentMeta } from "@/lib/attachments";
import { formatDueWhen, formatSgtTimestamp } from "@/lib/format";
import { plainTextFromHtml } from "@/lib/rich-text";
import { recurrenceLabel } from "@/lib/recurrence";
import type { Task } from "@/lib/types";
import { CategoryIcon } from "./CategoryIcon";
import { RichText } from "./RichText";

const COMPLETE_FLASH_MS = 320;

export function dateLabel(value: string | Date) {
  const iso = String(value).slice(0, 10);
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-SG", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function severityClass(s: string, mustDo = false) {
  if (mustDo) return "sev must";
  return `sev ${s.toLowerCase()}`;
}

export function DayMarkBadge({
  mark,
  compact = false,
}: {
  mark: {
    kind: "weekend" | "public_holiday";
    mark: string;
    detail: string;
    weekend: boolean;
  };
  compact?: boolean;
}) {
  const title =
    mark.kind === "public_holiday"
      ? mark.weekend
        ? `${mark.detail} · also weekend`
        : mark.detail
      : mark.detail;
  return (
    <span
      className={`day-mark day-mark-${mark.kind}${compact ? " compact" : ""}`}
      title={title}
      aria-label={`${mark.mark}: ${title}`}
    >
      {compact ? (mark.kind === "weekend" ? "Weekend" : "SG holiday") : mark.mark}
      {!compact ? <span className="day-mark-detail"> · {mark.detail}</span> : null}
    </span>
  );
}

export function SeverityPicker({
  value,
  onChange,
  options,
  ariaLabel = "Severity",
}: {
  value: string;
  options: readonly string[];
  onChange: (s: string) => void;
  ariaLabel?: string;
}) {
  return (
    <div className="sev-picker" role="group" aria-label={ariaLabel}>
      {options.map((s) => (
        <button
          key={s}
          type="button"
          className={value === s ? `sev-chip active ${s.toLowerCase()}` : `sev-chip ${s.toLowerCase()}`}
          onClick={() => onChange(s)}
        >
          {s}
        </button>
      ))}
    </div>
  );
}

export function TaskCompleteToggle({
  checked,
  disabled,
  label,
  onToggle,
}: {
  checked: boolean;
  disabled: boolean;
  label: string;
  onToggle: () => void | boolean | Promise<void | boolean>;
}) {
  const [optimistic, setOptimistic] = useState<boolean | null>(null);
  const [pending, setPending] = useState(false);
  const shown = optimistic ?? checked;

  useEffect(() => {
    setOptimistic(null);
    setPending(false);
  }, [checked]);

  return (
    <label className="task-check">
      <input
        type="checkbox"
        checked={shown}
        disabled={disabled || pending}
        aria-label={label}
        onChange={() => {
          void (async () => {
            const next = !shown;
            setOptimistic(next);
            setPending(true);
            try {
              // Fill black first, then move the row to Finished.
              if (next) {
                await new Promise((resolve) => setTimeout(resolve, COMPLETE_FLASH_MS));
              }
              const ok = await Promise.resolve(onToggle());
              if (ok === false || !next) setOptimistic(null);
              // On successful complete, keep black fill until the row unmounts.
            } catch {
              setOptimistic(null);
            } finally {
              setPending(false);
            }
          })();
        }}
      />
      <span className="task-check-box" aria-hidden="true" />
    </label>
  );
}

export function AttachmentThumbnails({ items }: { items: AttachmentMeta[] }) {
  if (!items.length) return null;
  return (
    <ul className="attachment-thumbs">
      {items.map((item) => (
        <li key={item.id}>
          {item.mime_type.startsWith("image/") ? (
            <a href={`/api/attachments/${item.id}`} target="_blank" rel="noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/attachments/${item.id}`} alt={item.filename} />
            </a>
          ) : (
            <a
              className="attachment-file-chip"
              href={`/api/attachments/${item.id}?download=1`}
              target="_blank"
              rel="noreferrer"
            >
              {item.filename}
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

export function TaskList({
  tasks,
  busy,
  onAction,
  labels,
  icons,
  attachmentsByTaskId,
}: {
  tasks: Task[];
  busy: boolean;
  onAction: (
    id: string,
    action: "postpone" | "complete" | "reopen" | "toggle_before_work",
  ) => void | boolean | Promise<void | boolean>;
  labels: Record<string, string>;
  icons?: Record<string, string>;
  attachmentsByTaskId?: Record<string, AttachmentMeta[]>;
}) {
  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <li
          key={task.id}
          className={
            task.must_do ? "task must-do" : task.before_work ? "task before-work" : "task"
          }
        >
          <div className="task-main">
            <TaskCompleteToggle
              checked={false}
              disabled={busy}
              label={`Mark ${plainTextFromHtml(task.title)} complete`}
              onToggle={() => onAction(task.id, "complete")}
            />
            <span
              className={
                task.must_do
                  ? severityClass(task.severity, true)
                  : task.before_work
                    ? "sev before"
                    : severityClass(task.severity)
              }
            >
              {task.must_do ? "MUST" : task.before_work ? "BEFORE" : task.severity}
            </span>
            <div>
              <RichText html={task.title} className="task-title" as="div" />
              <ul className="task-meta">
                <li>
                  <span className="category-inline">
                    <CategoryIcon icon={icons?.[task.kind]} slug={task.kind} />
                    {labels[task.kind] ?? task.kind}
                  </span>
                </li>
                <li>due {formatDueWhen(task.due_date, task.due_time)}</li>
                {task.before_work ? <li>before work</li> : null}
                {task.recurrence && task.recurrence !== "none" ? (
                  <li>{recurrenceLabel(task.recurrence, task.repeat_date)}</li>
                ) : null}
                <li>
                  slips {task.postpone_count}/3
                </li>
                <li>created {formatSgtTimestamp(task.created_at)} SGT</li>
              </ul>
              <AttachmentThumbnails items={attachmentsByTaskId?.[task.id] ?? []} />
            </div>
          </div>
          {!task.must_do ? (
            <div className="task-actions">
              <button
                type="button"
                className="btn-secondary"
                disabled={busy}
                onClick={() => onAction(task.id, "postpone")}
              >
                Postpone
              </button>
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
