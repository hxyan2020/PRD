"use client";

import { CategoryIcon } from "./CategoryIcon";
import { NoteActions } from "./NoteActions";
import { RichText } from "./RichText";
import type { AttachmentMeta } from "@/lib/attachments";
import { formatSgtTimestamp } from "@/lib/format";
import { GRATITUDE_MORNING_DAYS } from "@/lib/gratitude";
import { recurrenceLabel } from "@/lib/recurrence";
import type { CategoryRow, JournalEntry, Task } from "@/lib/types";

type Props = {
  categories: CategoryRow[];
  tasks: Task[];
  finished: Task[];
  gratitudes: JournalEntry[];
  today: string;
  attachmentsByJournalId?: Record<string, AttachmentMeta[]>;
  attachmentsByTaskId?: Record<string, AttachmentMeta[]>;
  busy: boolean;
  onBusy: (v: boolean) => void;
  onError: (msg: string | null) => void;
  onToast: (msg: string) => void;
  onRefresh: () => Promise<void>;
};

export function ManagePanel({
  categories,
  tasks,
  finished,
  gratitudes,
  attachmentsByJournalId,
  attachmentsByTaskId,
  busy,
  onBusy,
  onError,
  onToast,
  onRefresh,
}: Props) {
  const labels = Object.fromEntries(categories.map((c) => [c.slug, c.label]));
  const allTasks = [...tasks, ...finished];

  async function deleteCategory(id: string) {
    if (!window.confirm("Delete this category? Open tasks will move to another category.")) return;
    onBusy(true);
    onError(null);
    try {
      const res = await fetch("/api/categories", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || "Could not delete category.");
        return;
      }
      onToast(json.message || "Category deleted.");
      await onRefresh();
    } finally {
      onBusy(false);
    }
  }

  async function deleteTask(id: string) {
    if (!window.confirm("Delete this task permanently?")) return;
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
      onToast("Task deleted.");
      await onRefresh();
    } finally {
      onBusy(false);
    }
  }

  async function deleteGratitude(id: string) {
    if (!window.confirm("Delete this gratitude item?")) return;
    onBusy(true);
    onError(null);
    try {
      const res = await fetch("/api/gratitude", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || "Could not delete gratitude.");
        return;
      }
      onToast("Gratitude deleted.");
      await onRefresh();
    } finally {
      onBusy(false);
    }
  }

  return (
    <section className="section manage" id="manage">
      <h3>Manage</h3>

      <div className="manage-grid">
        <div className="manage-card">
          <h4>Categories</h4>
          <ul className="manage-list">
            {categories.map((c) => (
              <li key={c.id}>
                <div className="manage-row">
                  <div>
                    <p className="task-title category-inline">
                      <CategoryIcon icon={c.icon} slug={c.slug} />
                      {c.label}
                    </p>
                    <p className="task-meta">{c.slug}</p>
                  </div>
                  <NoteActions
                    busy={busy}
                    removeLabel="Delete category"
                    onRemove={() => void deleteCategory(c.id)}
                  />
                </div>
              </li>
            ))}
          </ul>
          {categories.length === 0 ? (
            <p className="empty quiet">No categories yet.</p>
          ) : null}
        </div>

        <div className="manage-card">
          <h4>Tasks</h4>
          <ul className="manage-list">
            {allTasks.slice(0, 40).map((t) => (
              <li key={t.id}>
                <div className="manage-row">
                  <div>
                    <RichText html={t.title} className="task-title" as="div" />
                    <p className="task-meta">
                      <span className="category-inline">
                        <CategoryIcon
                          icon={categories.find((c) => c.slug === t.kind)?.icon}
                          slug={t.kind}
                        />
                        {labels[t.kind] ?? t.kind}
                      </span>{" "}
                      · {t.status}
                      {t.is_backlog ? " · backlog" : ""}
                      {t.must_do ? " · must" : ""}
                      {t.before_work ? " · before work" : ""}
                      {t.recurrence && t.recurrence !== "none"
                        ? ` · ${recurrenceLabel(t.recurrence, t.repeat_date)}`
                        : ""}{" "}
                      · due {t.due_date} · created {formatSgtTimestamp(t.created_at)}
                      {t.finished_at ? ` · finished ${formatSgtTimestamp(t.finished_at)}` : ""}
                      {(attachmentsByTaskId?.[t.id]?.length ?? 0) > 0
                        ? ` · ${attachmentsByTaskId?.[t.id]?.length} file${(attachmentsByTaskId?.[t.id]?.length ?? 0) === 1 ? "" : "s"}`
                        : ""}
                    </p>
                  </div>
                  <NoteActions
                    busy={busy}
                    removeLabel="Delete task"
                    onRemove={() => void deleteTask(t.id)}
                  />
                </div>
              </li>
            ))}
          </ul>
          <p className="empty quiet manage-task-hint">
            Add new tasks on <a href="/start">Start</a>.
          </p>
        </div>

        <div className="manage-card">
          <h4>Gratitude</h4>
          <ul className="manage-list">
            {gratitudes.map((g) => (
              <li key={g.id}>
                <div className="manage-row">
                  <div>
                    <RichText html={g.gratitude_text} className="task-title" as="div" />
                    <p className="task-meta">
                      {g.gratitude_severity} · {g.entry_date} ·{" "}
                      {GRATITUDE_MORNING_DAYS[g.gratitude_severity]} mornings
                      {(attachmentsByJournalId?.[g.id]?.length ?? 0) > 0
                        ? ` · ${attachmentsByJournalId?.[g.id]?.length} file${(attachmentsByJournalId?.[g.id]?.length ?? 0) === 1 ? "" : "s"}`
                        : ""}
                    </p>
                  </div>
                  <NoteActions
                    busy={busy}
                    removeLabel="Delete gratitude"
                    onRemove={() => void deleteGratitude(g.id)}
                  />
                </div>
              </li>
            ))}
          </ul>
          <p className="empty quiet manage-task-hint">
            Add new gratitude on <a href="/gratitude">Gratitude</a>.
          </p>
        </div>
      </div>
    </section>
  );
}
