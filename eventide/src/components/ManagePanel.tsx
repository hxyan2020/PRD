"use client";

import { useState } from "react";
import { AttachmentsPanel, uploadAttachmentFile, type PendingFile } from "./AttachmentsPanel";
import { CategoryIcon } from "./CategoryIcon";
import { CategoryPicker } from "./CategoryPicker";
import { IconKeyPicker } from "./IconKeyPicker";
import { RichText } from "./RichText";
import { RichTextEditor } from "./RichTextEditor";
import type { AttachmentMeta } from "@/lib/attachments";
import { formatSgtTimestamp } from "@/lib/format";
import { GRATITUDE_MORNING_DAYS, GRATITUDE_SEVERITIES } from "@/lib/gratitude";
import { isBlankHtml, sanitizeHtml } from "@/lib/rich-text";
import { recurrenceLabel, type Recurrence } from "@/lib/recurrence";
import type { CategoryRow, GratitudeSeverity, JournalEntry, Severity, Task } from "@/lib/types";

const TASK_SEVERITIES: Severity[] = ["P0", "P1", "P2", "P3"];
const RECURRENCE_OPTIONS: { value: Recurrence; label: string }[] = [
  { value: "none", label: "Does not repeat" },
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
];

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
  today,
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

  const [catLabel, setCatLabel] = useState("");
  const [editingCat, setEditingCat] = useState<CategoryRow | null>(null);

  const [taskDraft, setTaskDraft] = useState({
    title: "",
    category: categories[0]?.slug ?? "freedom",
    severity: "P1" as Severity,
    dueDate: today,
    isBacklog: false,
    beforeWork: false,
    recurrence: "none" as Recurrence,
    repeatDate: today,
  });
  const [taskPending, setTaskPending] = useState<PendingFile[]>([]);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [gratDraft, setGratDraft] = useState({
    text: "",
    severity: "P2" as GratitudeSeverity,
    entryDate: today,
  });
  const [gratPending, setGratPending] = useState<PendingFile[]>([]);
  const [editingGrat, setEditingGrat] = useState<JournalEntry | null>(null);

  async function saveCategory() {
    onBusy(true);
    onError(null);
    try {
      const res = await fetch("/api/categories", {
        method: editingCat ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(
          editingCat
            ? {
                id: editingCat.id,
                label: editingCat.label,
                slug: editingCat.slug,
                icon: editingCat.icon,
              }
            : { label: catLabel },
        ),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || "Category save failed.");
        return;
      }
      onToast(editingCat ? "Category updated." : "Category added.");
      setCatLabel("");
      setEditingCat(null);
      await onRefresh();
    } finally {
      onBusy(false);
    }
  }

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

  async function saveTask() {
    onBusy(true);
    onError(null);
    try {
      if (editingTask) {
        const res = await fetch("/api/tasks", {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            action: "update",
            id: editingTask.id,
            title: sanitizeHtml(editingTask.title),
            category: editingTask.kind,
            severity: editingTask.severity,
            dueDate: editingTask.due_date,
            isBacklog: editingTask.is_backlog,
            mustDo: editingTask.must_do,
            beforeWork: editingTask.before_work,
            status: editingTask.status,
            recurrence: editingTask.recurrence ?? "none",
            repeatDate:
              (editingTask.recurrence ?? "none") === "none"
                ? null
                : editingTask.repeat_date || today,
          }),
        });
        const json = await res.json();
        if (!res.ok) {
          onError(json.error || "Task update failed.");
          return;
        }
        onToast(json.message || "Task updated.");
        setEditingTask(null);
      } else {
        const res = await fetch("/api/tasks", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            action: "create",
            title: sanitizeHtml(taskDraft.title),
            category: taskDraft.category,
            severity: taskDraft.severity,
            dueDate: taskDraft.dueDate,
            isBacklog: taskDraft.isBacklog,
            beforeWork: taskDraft.beforeWork,
            recurrence: taskDraft.recurrence,
            repeatDate: taskDraft.recurrence === "none" ? undefined : taskDraft.repeatDate,
          }),
        });
        const json = await res.json();
        if (!res.ok) {
          onError(json.error || "Task create failed.");
          return;
        }
        onToast(json.message || "Task added.");
        setTaskDraft({
          title: "",
          category: categories[0]?.slug ?? "freedom",
          severity: "P1",
          dueDate: today,
          isBacklog: false,
          beforeWork: false,
          recurrence: "none",
          repeatDate: today,
        });
      }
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
      if (editingTask?.id === id) setEditingTask(null);
      await onRefresh();
    } finally {
      onBusy(false);
    }
  }

  async function saveGratitude() {
    onBusy(true);
    onError(null);
    try {
      if (editingGrat) {
        const res = await fetch("/api/gratitude", {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            id: editingGrat.id,
            gratitudeText: sanitizeHtml(editingGrat.gratitude_text),
            gratitudeSeverity: editingGrat.gratitude_severity,
            entryDate: editingGrat.entry_date,
          }),
        });
        const json = await res.json();
        if (!res.ok) {
          onError(json.error || "Gratitude update failed.");
          return;
        }
        onToast("Gratitude updated.");
        setEditingGrat(null);
      } else {
        const res = await fetch("/api/gratitude", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            gratitudeText: gratDraft.text,
            gratitudeSeverity: gratDraft.severity,
            entryDate: gratDraft.entryDate,
          }),
        });
        const json = await res.json();
        if (!res.ok) {
          onError(json.error || "Gratitude create failed.");
          return;
        }
        onToast(json.message || "Gratitude added.");
        setGratDraft({ text: "", severity: "P2", entryDate: today });
      }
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
      if (editingGrat?.id === id) setEditingGrat(null);
      await onRefresh();
    } finally {
      onBusy(false);
    }
  }

  return (
    <section className="section manage" id="manage">
      <h3>Manage</h3>
      <p className="section-lede">
        Add, edit, or delete categories, tasks, and gratitude items anytime. Tasks can repeat daily,
        weekly, or monthly from a date you choose.
      </p>

      <div className="manage-grid">
        <div className="manage-card">
          <h4>Categories</h4>
          <ul className="manage-list">
            {categories.map((c) => (
              <li key={c.id}>
                {editingCat?.id === c.id ? (
                  <div className="manage-edit">
                    <input
                      value={editingCat.label}
                      onChange={(e) => setEditingCat({ ...editingCat, label: e.target.value })}
                    />
                    <input
                      value={editingCat.slug}
                      onChange={(e) => setEditingCat({ ...editingCat, slug: e.target.value })}
                    />
                    <IconKeyPicker
                      value={editingCat.icon}
                      disabled={busy}
                      onChange={(icon) => setEditingCat({ ...editingCat, icon })}
                    />
                    <div className="cta-row">
                      <button type="button" className="btn-primary quiet" disabled={busy} onClick={() => void saveCategory()}>
                        Save
                      </button>
                      <button type="button" className="btn-ghost" onClick={() => setEditingCat(null)}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="manage-row">
                    <div>
                      <p className="task-title category-inline">
                        <CategoryIcon icon={c.icon} slug={c.slug} />
                        {c.label}
                      </p>
                      <p className="task-meta">{c.slug}</p>
                    </div>
                    <div className="task-actions">
                      <button type="button" className="btn-secondary" disabled={busy} onClick={() => setEditingCat(c)}>
                        Edit
                      </button>
                      <button type="button" className="btn-ghost" disabled={busy} onClick={() => void deleteCategory(c.id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
          <div className="manage-edit">
            <input
              value={catLabel}
              onChange={(e) => setCatLabel(e.target.value)}
              placeholder="New category label"
            />
            <button
              type="button"
              className="btn-primary"
              disabled={busy || !catLabel.trim()}
              onClick={() => {
                setEditingCat(null);
                void (async () => {
                  onBusy(true);
                  onError(null);
                  try {
                    const res = await fetch("/api/categories", {
                      method: "POST",
                      headers: { "content-type": "application/json" },
                      body: JSON.stringify({ label: catLabel }),
                    });
                    const json = await res.json();
                    if (!res.ok) {
                      onError(json.error || "Category save failed.");
                      return;
                    }
                    onToast("Category added.");
                    setCatLabel("");
                    await onRefresh();
                  } finally {
                    onBusy(false);
                  }
                })();
              }}
            >
              Add category
            </button>
          </div>
        </div>

        <div className="manage-card">
          <h4>Tasks</h4>
          <ul className="manage-list">
            {allTasks.slice(0, 40).map((t) => (
              <li key={t.id}>
                {editingTask?.id === t.id ? (
                  <div className="manage-edit">
                    <RichTextEditor
                      value={editingTask.title}
                      disabled={busy}
                      ariaLabel="Task"
                      onChange={(html) => setEditingTask({ ...editingTask, title: html })}
                    />
                    <CategoryPicker
                      categories={categories}
                      value={editingTask.kind}
                      disabled={busy}
                      onChange={(slug) => setEditingTask({ ...editingTask, kind: slug })}
                    />
                    <label className="field">
                      <span>Due date</span>
                      <input
                        type="date"
                        value={editingTask.due_date}
                        onChange={(e) => setEditingTask({ ...editingTask, due_date: e.target.value })}
                      />
                    </label>
                    <label className="field">
                      <span>Repeats</span>
                      <select
                        value={editingTask.recurrence ?? "none"}
                        onChange={(e) =>
                          setEditingTask({
                            ...editingTask,
                            recurrence: e.target.value as Recurrence,
                            repeat_date:
                              e.target.value === "none"
                                ? null
                                : editingTask.repeat_date || editingTask.due_date || today,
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
                    {(editingTask.recurrence ?? "none") !== "none" && (
                      <label className="field">
                        <span>
                          {editingTask.recurrence === "daily"
                            ? "Start / repeating date"
                            : editingTask.recurrence === "weekly"
                              ? "Repeating date (weekday)"
                              : "Repeating date (day of month)"}
                        </span>
                        <input
                          type="date"
                          value={editingTask.repeat_date || today}
                          onChange={(e) =>
                            setEditingTask({ ...editingTask, repeat_date: e.target.value })
                          }
                        />
                      </label>
                    )}
                    <div className="sev-picker" role="group">
                      {TASK_SEVERITIES.map((s) => (
                        <button
                          key={s}
                          type="button"
                          className={
                            editingTask.severity === s
                              ? `sev-chip active ${s.toLowerCase()}`
                              : `sev-chip ${s.toLowerCase()}`
                          }
                          onClick={() => setEditingTask({ ...editingTask, severity: s })}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                    <label className="check-row">
                      <input
                        type="checkbox"
                        checked={editingTask.is_backlog}
                        onChange={(e) =>
                          setEditingTask({ ...editingTask, is_backlog: e.target.checked })
                        }
                      />
                      Backlog
                    </label>
                    <label className="check-row">
                      <input
                        type="checkbox"
                        checked={editingTask.must_do}
                        onChange={(e) =>
                          setEditingTask({ ...editingTask, must_do: e.target.checked })
                        }
                      />
                      Must do
                    </label>
                    <label className="check-row">
                      <input
                        type="checkbox"
                        checked={editingTask.before_work}
                        onChange={(e) =>
                          setEditingTask({ ...editingTask, before_work: e.target.checked })
                        }
                      />
                      Before work
                    </label>
                    <select
                      value={editingTask.status}
                      onChange={(e) =>
                        setEditingTask({
                          ...editingTask,
                          status: e.target.value as Task["status"],
                        })
                      }
                    >
                      <option value="open">Open</option>
                      <option value="done">Done</option>
                    </select>
                    <AttachmentsPanel
                      taskId={editingTask.id}
                      attachments={attachmentsByTaskId?.[editingTask.id] ?? []}
                      immediate
                      compact
                      embedded
                      busy={busy}
                      onBusy={onBusy}
                      onError={onError}
                      onToast={onToast}
                      onChanged={() => void onRefresh()}
                    />
                    <div className="cta-row">
                      <button type="button" className="btn-primary quiet" disabled={busy} onClick={() => void saveTask()}>
                        Save
                      </button>
                      <button type="button" className="btn-ghost" onClick={() => setEditingTask(null)}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="manage-row">
                    <div>
                      <RichText html={t.title} className="task-title" as="div" />
                      <p className="task-meta">
                        <span className="category-inline">
                          <CategoryIcon icon={categories.find((c) => c.slug === t.kind)?.icon} slug={t.kind} />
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
                    <div className="task-actions">
                      <button type="button" className="btn-secondary" disabled={busy} onClick={() => setEditingTask(t)}>
                        Edit
                      </button>
                      <button type="button" className="btn-ghost" disabled={busy} onClick={() => void deleteTask(t.id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
          <div className="manage-edit">
            <RichTextEditor
              value={taskDraft.title}
              disabled={busy}
              placeholder="New task title"
              ariaLabel="New task"
              onChange={(html) => setTaskDraft({ ...taskDraft, title: html })}
            />
            <CategoryPicker
              categories={categories}
              value={taskDraft.category}
              disabled={busy}
              onChange={(slug) => setTaskDraft({ ...taskDraft, category: slug })}
            />
            <label className="field">
              <span>Due date</span>
              <input
                type="date"
                value={taskDraft.dueDate}
                onChange={(e) => setTaskDraft({ ...taskDraft, dueDate: e.target.value })}
              />
            </label>
            <label className="field">
              <span>Repeats</span>
              <select
                value={taskDraft.recurrence}
                onChange={(e) =>
                  setTaskDraft({
                    ...taskDraft,
                    recurrence: e.target.value as Recurrence,
                    repeatDate:
                      e.target.value === "none" ? taskDraft.repeatDate : taskDraft.repeatDate || today,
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
            {taskDraft.recurrence !== "none" && (
              <label className="field">
                <span>
                  {taskDraft.recurrence === "daily"
                    ? "Start / repeating date"
                    : taskDraft.recurrence === "weekly"
                      ? "Repeating date (weekday)"
                      : "Repeating date (day of month)"}
                </span>
                <input
                  type="date"
                  value={taskDraft.repeatDate}
                  onChange={(e) => setTaskDraft({ ...taskDraft, repeatDate: e.target.value })}
                />
              </label>
            )}
            <label className="check-row">
              <input
                type="checkbox"
                checked={taskDraft.isBacklog}
                onChange={(e) => setTaskDraft({ ...taskDraft, isBacklog: e.target.checked })}
              />
              Save as backlog
            </label>
            <label className="check-row">
              <input
                type="checkbox"
                checked={taskDraft.beforeWork}
                disabled={taskDraft.isBacklog}
                onChange={(e) => setTaskDraft({ ...taskDraft, beforeWork: e.target.checked })}
              />
              Before work
            </label>
            <AttachmentsPanel
              embedded
              compact
              pending={taskPending}
              onPendingChange={setTaskPending}
              busy={busy}
              onBusy={onBusy}
              onError={onError}
              onToast={onToast}
            />
            <button
              type="button"
              className="btn-primary"
              disabled={busy || isBlankHtml(taskDraft.title)}
              onClick={() => {
                void (async () => {
                  onBusy(true);
                  onError(null);
                  try {
                    const res = await fetch("/api/tasks", {
                      method: "POST",
                      headers: { "content-type": "application/json" },
                      body: JSON.stringify({
                        action: "create",
                        title: sanitizeHtml(taskDraft.title),
                        category: taskDraft.category,
                        severity: taskDraft.severity,
                        dueDate: taskDraft.dueDate,
                        isBacklog: taskDraft.isBacklog,
                        beforeWork: taskDraft.beforeWork,
                        recurrence: taskDraft.recurrence,
                        repeatDate:
                          taskDraft.recurrence === "none" ? undefined : taskDraft.repeatDate,
                      }),
                    });
                    const json = await res.json();
                    if (!res.ok) {
                      onError(json.error || "Task create failed.");
                      return;
                    }
                    const taskId = json.task?.id as string | undefined;
                    if (taskId && taskPending.length > 0) {
                      for (const item of taskPending) {
                        const uploaded = await uploadAttachmentFile({ file: item.file, taskId });
                        if (!uploaded.ok) {
                          onError(uploaded.error);
                          break;
                        }
                        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
                      }
                      setTaskPending([]);
                    }
                    onToast(json.message || "Task added.");
                    setTaskDraft({
                      title: "",
                      category: categories[0]?.slug ?? "freedom",
                      severity: "P1",
                      dueDate: today,
                      isBacklog: false,
                      beforeWork: false,
                      recurrence: "none",
                      repeatDate: today,
                    });
                    await onRefresh();
                  } finally {
                    onBusy(false);
                  }
                })();
              }}
            >
              Add task
            </button>
          </div>
        </div>

        <div className="manage-card">
          <h4>Gratitude</h4>
          <ul className="manage-list">
            {gratitudes.map((g) => (
              <li key={g.id}>
                {editingGrat?.id === g.id ? (
                  <div className="manage-edit">
                    <RichTextEditor
                      value={editingGrat.gratitude_text}
                      disabled={busy}
                      ariaLabel="Gratitude"
                      onChange={(html) =>
                        setEditingGrat({ ...editingGrat, gratitude_text: html })
                      }
                    />
                    <input
                      type="date"
                      value={editingGrat.entry_date}
                      onChange={(e) =>
                        setEditingGrat({ ...editingGrat, entry_date: e.target.value })
                      }
                    />
                    <div className="sev-picker" role="group">
                      {GRATITUDE_SEVERITIES.map((s) => (
                        <button
                          key={s}
                          type="button"
                          className={
                            editingGrat.gratitude_severity === s
                              ? `sev-chip active ${s.toLowerCase()}`
                              : `sev-chip ${s.toLowerCase()}`
                          }
                          onClick={() =>
                            setEditingGrat({ ...editingGrat, gratitude_severity: s })
                          }
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                    <AttachmentsPanel
                      journalEntryId={editingGrat.id}
                      attachments={attachmentsByJournalId?.[editingGrat.id] ?? []}
                      immediate
                      compact
                      embedded
                      busy={busy}
                      onBusy={onBusy}
                      onError={onError}
                      onToast={onToast}
                      onChanged={() => void onRefresh()}
                    />
                    <div className="cta-row">
                      <button type="button" className="btn-primary quiet" disabled={busy} onClick={() => void saveGratitude()}>
                        Save
                      </button>
                      <button type="button" className="btn-ghost" onClick={() => setEditingGrat(null)}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="manage-row">
                    <div>
                      <RichText html={g.gratitude_text} className="task-title" as="div" />
                      <p className="task-meta">
                        {g.gratitude_severity} · {g.entry_date} · {GRATITUDE_MORNING_DAYS[g.gratitude_severity]}{" "}
                        mornings
                        {(attachmentsByJournalId?.[g.id]?.length ?? 0) > 0
                          ? ` · ${attachmentsByJournalId?.[g.id]?.length} file${(attachmentsByJournalId?.[g.id]?.length ?? 0) === 1 ? "" : "s"}`
                          : ""}
                      </p>
                    </div>
                    <div className="task-actions">
                      <button type="button" className="btn-secondary" disabled={busy} onClick={() => setEditingGrat(g)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn-ghost"
                        disabled={busy}
                        onClick={() => void deleteGratitude(g.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
          <div className="manage-edit">
            <RichTextEditor
              value={gratDraft.text}
              disabled={busy}
              placeholder="New gratitude"
              ariaLabel="New gratitude"
              onChange={(html) => setGratDraft({ ...gratDraft, text: html })}
            />
            <input
              type="date"
              value={gratDraft.entryDate}
              onChange={(e) => setGratDraft({ ...gratDraft, entryDate: e.target.value })}
            />
            <div className="sev-picker" role="group">
              {GRATITUDE_SEVERITIES.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={
                    gratDraft.severity === s
                      ? `sev-chip active ${s.toLowerCase()}`
                      : `sev-chip ${s.toLowerCase()}`
                  }
                  onClick={() => setGratDraft({ ...gratDraft, severity: s })}
                >
                  {s}
                </button>
              ))}
            </div>
            <AttachmentsPanel
              embedded
              compact
              pending={gratPending}
              onPendingChange={setGratPending}
              busy={busy}
              onBusy={onBusy}
              onError={onError}
              onToast={onToast}
            />
            <button
              type="button"
              className="btn-primary"
              disabled={busy || isBlankHtml(gratDraft.text)}
              onClick={() => {
                void (async () => {
                  onBusy(true);
                  onError(null);
                  try {
                    const res = await fetch("/api/gratitude", {
                      method: "POST",
                      headers: { "content-type": "application/json" },
                      body: JSON.stringify({
                        gratitudeText: sanitizeHtml(gratDraft.text),
                        gratitudeSeverity: gratDraft.severity,
                        entryDate: gratDraft.entryDate,
                      }),
                    });
                    const json = await res.json();
                    if (!res.ok) {
                      onError(json.error || "Gratitude create failed.");
                      return;
                    }
                    const entryId = json.entry?.id as string | undefined;
                    if (entryId && gratPending.length > 0) {
                      for (const item of gratPending) {
                        const uploaded = await uploadAttachmentFile({
                          file: item.file,
                          journalEntryId: entryId,
                        });
                        if (!uploaded.ok) {
                          onError(uploaded.error);
                          break;
                        }
                        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
                      }
                      setGratPending([]);
                    }
                    onToast(json.message || "Gratitude added.");
                    setGratDraft({ text: "", severity: "P2", entryDate: today });
                    await onRefresh();
                  } finally {
                    onBusy(false);
                  }
                })();
              }}
            >
              Add gratitude
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
