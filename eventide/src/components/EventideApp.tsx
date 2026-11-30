"use client";

import { useCallback, useEffect, useState, startTransition } from "react";
import { NotificationScheduler } from "./NotificationScheduler";
import type { JournalEntry, Severity, Task } from "@/lib/types";

type Dashboard = {
  today: string;
  todayEntry: JournalEntry | null;
  entries: JournalEntry[];
  tasks: Task[];
};

type Me = {
  name: string;
  todaySgt: string;
  eveningDue: boolean;
  morningWindow: boolean;
  schedules: { eveningPrompt: string; morningGratitude: string };
};

const SEVERITIES: Severity[] = ["P0", "P1", "P2", "P3"];

function dateLabel(value: string | Date) {
  const iso = String(value).slice(0, 10);
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-SG", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function severityClass(s: Severity, mustDo: boolean) {
  if (mustDo) return "sev must";
  return `sev ${s.toLowerCase()}`;
}

export function EventideApp() {
  const [me, setMe] = useState<Me | null>(null);
  const [data, setData] = useState<Dashboard | null>(null);
  const [weekGratitude, setWeekGratitude] = useState<JournalEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [workText, setWorkText] = useState("");
  const [financeText, setFinanceText] = useState("");
  const [gratitudeText, setGratitudeText] = useState("");
  const [workSeverity, setWorkSeverity] = useState<Severity>("P1");
  const [financeSeverity, setFinanceSeverity] = useState<Severity>("P2");

  const refresh = useCallback(async () => {
    setError(null);
    const [meRes, dashRes, weekRes] = await Promise.all([
      fetch("/api/me", { cache: "no-store" }),
      fetch("/api/journal", { cache: "no-store" }),
      fetch("/api/journal?gratitudeWeek=1", { cache: "no-store" }),
    ]);
    if (meRes.status === 401 || dashRes.status === 401) {
      setError("Sign in through Cursor to open your private Eventide.");
      return;
    }
    if (!meRes.ok || !dashRes.ok) {
      setError("Could not load your journal. Try again.");
      return;
    }
    const meJson = (await meRes.json()) as Me;
    const dashJson = (await dashRes.json()) as Dashboard;
    const weekJson = await weekRes.json();
    startTransition(() => {
      setMe(meJson);
      setData(dashJson);
      setWeekGratitude(weekJson.entries ?? []);
      if (dashJson.todayEntry) {
        setWorkText(dashJson.todayEntry.work_text || "");
        setFinanceText(dashJson.todayEntry.finance_text || "");
        setGratitudeText(dashJson.todayEntry.gratitude_text || "");
      }
    });
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(t);
  }, [toast]);

  async function submitEvening(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/journal", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          workText,
          financeText,
          gratitudeText,
          workSeverity,
          financeSeverity,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not save.");
        return;
      }
      setToast("Evening check-in saved. Tasks land on tomorrow.");
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function taskAction(id: string, action: "postpone" | "complete") {
    setBusy(true);
    try {
      const res = await fetch("/api/tasks", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Action failed.");
        return;
      }
      setToast(json.message || (action === "complete" ? "Done." : "Postponed."));
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  const openTasks = data?.tasks ?? [];
  const mustDos = openTasks.filter((t) => t.must_do);
  const dueToday = openTasks.filter(
    (t) => !t.must_do && String(t.due_date).slice(0, 10) <= (data?.today ?? ""),
  );
  const upcoming = openTasks.filter(
    (t) => !t.must_do && String(t.due_date).slice(0, 10) > (data?.today ?? ""),
  );

  return (
    <div className="shell">
      <div className="atmosphere" aria-hidden />
      <header className="topbar">
        <div>
          <p className="eyebrow">Asia/Singapore · daily ritual</p>
          <h1 className="brand">Eventide</h1>
        </div>
        <div className="top-meta">
          <span>{me?.name ?? "…"}</span>
          <span>{me ? dateLabel(me.todaySgt) : ""}</span>
        </div>
      </header>

      <NotificationScheduler />

      {toast && <div className="toast" role="status">{toast}</div>}
      {error && <div className="error-banner" role="alert">{error}</div>}

      <main className="main">
        <section className="hero">
          <h2 className="hero-title">Close the day. Aim tomorrow. Keep what mattered.</h2>
          <p className="hero-lede">
            At {me?.schedules.eveningPrompt ?? "22:00 SGT"}, capture one work finish, one step toward
            financial freedom, and one gratitude. At{" "}
            {me?.schedules.morningGratitude ?? "07:15 SGT"}, revisit a week of thanks.
          </p>
          <div className="cta-row">
            <a className="btn-primary" href="#evening">
              Evening check-in
            </a>
            <a className="btn-ghost" href="#gratitude-week">
              Week of gratitude
            </a>
          </div>
        </section>

        {(me?.morningWindow || weekGratitude.length > 0) && (
          <section id="gratitude-week" className="section">
            <h3>Morning light · past week</h3>
            <p className="section-lede">
              Gratitude you wrote over the last seven days — your soft start around 7:15&nbsp;am SGT.
            </p>
            {weekGratitude.length === 0 ? (
              <p className="empty">No gratitudes yet this week. Tonight&apos;s entry begins the trail.</p>
            ) : (
              <ul className="gratitude-list">
                {weekGratitude.map((entry) => (
                  <li key={entry.id}>
                    <time dateTime={String(entry.entry_date).slice(0, 10)}>
                      {dateLabel(entry.entry_date)}
                    </time>
                    <p>{entry.gratitude_text}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <section className="section" id="tasks">
          <h3>Open intentions</h3>
          <p className="section-lede">
            Postpone slides a task one day. After three slips, severity climbs — P3→P2→P1→P0, then must
            do.
          </p>

          {mustDos.length > 0 && (
            <div className="task-group">
              <h4>Must do</h4>
              <TaskList tasks={mustDos} busy={busy} onAction={taskAction} />
            </div>
          )}
          {dueToday.length > 0 && (
            <div className="task-group">
              <h4>Due today</h4>
              <TaskList tasks={dueToday} busy={busy} onAction={taskAction} />
            </div>
          )}
          {upcoming.length > 0 && (
            <div className="task-group">
              <h4>Upcoming</h4>
              <TaskList tasks={upcoming} busy={busy} onAction={taskAction} />
            </div>
          )}
          {openTasks.length === 0 && (
            <p className="empty">No open tasks. Your evening check-in will create tomorrow&apos;s work and finance aims.</p>
          )}
        </section>

        <section className="section evening" id="evening">
          <h3>Evening check-in</h3>
          <p className="section-lede">
            {me?.eveningDue
              ? "It is after 10:00 pm SGT — a good moment to write tonight’s three lines."
              : "You can write anytime; reminders fire near 10:00 pm SGT."}
          </p>

          <form className="evening-form" onSubmit={(e) => void submitEvening(e)}>
            <label className="field">
              <span>One thing to finish tomorrow for work</span>
              <textarea
                value={workText}
                onChange={(e) => setWorkText(e.target.value)}
                rows={2}
                placeholder="Ship the reconciliation patch…"
                required={false}
              />
              <SeverityPicker value={workSeverity} onChange={setWorkSeverity} />
            </label>

            <label className="field">
              <span>One thing for long-term financial freedom</span>
              <textarea
                value={financeText}
                onChange={(e) => setFinanceText(e.target.value)}
                rows={2}
                placeholder="Review index allocation / cut one subscription…"
              />
              <SeverityPicker value={financeSeverity} onChange={setFinanceSeverity} />
            </label>

            <label className="field">
              <span>One thing I am grateful for</span>
              <textarea
                value={gratitudeText}
                onChange={(e) => setGratitudeText(e.target.value)}
                rows={2}
                placeholder="A quiet dinner, a clear decision, someone’s patience…"
                required
              />
            </label>

            <button className="btn-primary" type="submit" disabled={busy}>
              {busy ? "Saving…" : "Save tonight’s Eventide"}
            </button>
          </form>
        </section>

        <section className="section rules">
          <h3>How severity climbs</h3>
          <ol>
            <li>Each postpone moves the due date by one day (max three slips at the current level).</li>
            <li>On the fourth day after three postpones: P3→P2, P2→P1, P1→P0, P0→must do.</li>
            <li>Must-do tasks stay locked until you complete them.</li>
          </ol>
        </section>
      </main>
    </div>
  );
}

function SeverityPicker({
  value,
  onChange,
}: {
  value: Severity;
  onChange: (s: Severity) => void;
}) {
  return (
    <div className="sev-picker" role="group" aria-label="Severity">
      {SEVERITIES.map((s) => (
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

function TaskList({
  tasks,
  busy,
  onAction,
}: {
  tasks: Task[];
  busy: boolean;
  onAction: (id: string, action: "postpone" | "complete") => void;
}) {
  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <li key={task.id} className={task.must_do ? "task must-do" : "task"}>
          <div className="task-main">
            <span className={severityClass(task.severity, task.must_do)}>
              {task.must_do ? "MUST" : task.severity}
            </span>
            <div>
              <p className="task-title">{task.title}</p>
              <p className="task-meta">
                {task.kind === "work" ? "Work" : "Financial freedom"} · due {dateLabel(task.due_date)} ·
                slips {task.postpone_count}/3
              </p>
            </div>
          </div>
          <div className="task-actions">
            {!task.must_do && (
              <button
                type="button"
                className="btn-secondary"
                disabled={busy}
                onClick={() => onAction(task.id, "postpone")}
              >
                Postpone +1 day
              </button>
            )}
            <button
              type="button"
              className="btn-primary quiet"
              disabled={busy}
              onClick={() => onAction(task.id, "complete")}
            >
              Done
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
