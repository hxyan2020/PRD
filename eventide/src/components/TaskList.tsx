"use client";

import { useState } from "react";
import type { AttachmentMeta } from "@/lib/attachments";
import { formatDueWhen, formatSgtTimestamp } from "@/lib/format";
import { plainTextFromHtml } from "@/lib/rich-text";
import { recurrenceLabel } from "@/lib/recurrence";
import type { CategoryRow, Task } from "@/lib/types";
import { CategoryIcon } from "./CategoryIcon";
import { NoteActions } from "./NoteActions";
import { RichText } from "./RichText";
import { TaskComposer } from "./TaskComposer";
import {
  AttachmentThumbnails,
  severityClass,
  TaskCompleteToggle,
} from "./duskline-ui";

export function TaskList({
  tasks,
  busy,
  onAction,
  labels,
  icons,
  attachmentsByTaskId,
  categories = [],
  today = "",
  onBusy,
  onError,
  onToast,
  onChanged,
  finished = false,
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
  categories?: CategoryRow[];
  today?: string;
  onBusy?: (v: boolean) => void;
  onError?: (msg: string | null) => void;
  onToast?: (msg: string) => void;
  onChanged?: () => Promise<void>;
  /** Finished list: checked toggle reopens; no postpone. */
  finished?: boolean;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const canManage = Boolean(categories.length && today && onBusy && onError && onToast && onChanged);

  async function removeTask(id: string) {
    if (!onBusy || !onError || !onToast || !onChanged) return;
    onBusy(true);
    onError(null);
    try {
      const res = await fetch("/api/tasks", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || "Could not delete task.");
        return;
      }
      if (editingId === id) setEditingId(null);
      onToast(json.message || "Task deleted.");
      await onChanged();
    } finally {
      onBusy(false);
    }
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => {
        const editing = editingId === task.id;
        return (
          <li
            id={`task-${task.id}`}
            key={task.id}
            className={
              finished
                ? "task finished-task"
                : task.must_do
                  ? "task must-do"
                  : task.before_work
                    ? "task before-work"
                    : "task"
            }
          >
            {editing && canManage ? (
              <TaskComposer
                heading="Edit task"
                categories={categories}
                today={today}
                busy={busy}
                onBusy={onBusy!}
                onError={onError!}
                onToast={onToast!}
                onCreated={async () => {
                  setEditingId(null);
                  await onChanged!();
                }}
                task={task}
                attachments={attachmentsByTaskId?.[task.id] ?? []}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <>
                <div className="task-main">
                  <div className="task-main-top">
                    <TaskCompleteToggle
                      checked={finished}
                      disabled={busy}
                      label={
                        finished
                          ? `Reopen ${plainTextFromHtml(task.title)}`
                          : `Mark ${plainTextFromHtml(task.title)} complete`
                      }
                      onToggle={() => onAction(task.id, finished ? "reopen" : "complete")}
                    />
                    <span
                      className={
                        finished
                          ? severityClass(task.severity)
                          : task.must_do
                            ? severityClass(task.severity, true)
                            : task.before_work
                              ? "sev before"
                              : severityClass(task.severity)
                      }
                    >
                      {finished
                        ? "DONE"
                        : task.must_do
                          ? "MUST"
                          : task.before_work
                            ? "BEFORE"
                            : task.severity}
                    </span>
                    {canManage || (!finished && !task.must_do) ? (
                      <NoteActions
                        busy={busy}
                        editLabel="Edit task"
                        removeLabel="Delete task"
                        postponeLabel="Postpone to tomorrow"
                        onEdit={canManage ? () => setEditingId(task.id) : undefined}
                        onRemove={canManage ? () => void removeTask(task.id) : undefined}
                        onPostpone={
                          !finished && !task.must_do
                            ? () => onAction(task.id, "postpone")
                            : undefined
                        }
                      />
                    ) : null}
                  </div>
                  <div className="note-card-copy">
                    <RichText html={task.title} className="task-title" as="div" imageRow />
                    <ul className="task-meta">
                      <li>
                        <span className="category-inline">
                          <CategoryIcon icon={icons?.[task.kind]} slug={task.kind} />
                          {labels[task.kind] ?? task.kind}
                        </span>
                      </li>
                      {task.is_backlog && !finished ? <li>backlog</li> : null}
                      <li>
                        {task.is_backlog &&
                        !finished &&
                        task.recurrence &&
                        task.recurrence !== "none"
                          ? "next due "
                          : "due "}
                        {formatDueWhen(task.due_date, task.due_time)}
                      </li>
                      {task.before_work && !finished ? <li>before work</li> : null}
                      {task.recurrence && task.recurrence !== "none" ? (
                        <li>{recurrenceLabel(task.recurrence, task.repeat_date)}</li>
                      ) : null}
                      {!finished ? <li>slips {task.postpone_count}/3</li> : null}
                      <li>Created {formatSgtTimestamp(task.created_at)} SGT</li>
                      {finished && task.finished_at ? (
                        <li>Finished {formatSgtTimestamp(task.finished_at)} SGT</li>
                      ) : null}
                    </ul>
                    <AttachmentThumbnails items={attachmentsByTaskId?.[task.id] ?? []} />
                  </div>
                </div>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}
