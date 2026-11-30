"use client";

import { useCallback, useEffect, useState, startTransition } from "react";
import {
  AttachmentsPanel,
  uploadAttachmentFile,
  type PendingFile,
} from "./AttachmentsPanel";
import { CheerUps } from "./CheerUps";
import { ManagePanel } from "./ManagePanel";
import { NotificationScheduler } from "./NotificationScheduler";
import { WorkTimer } from "./WorkTimer";
import { WorryCorner } from "./WorryCorner";
import type { AttachmentMeta } from "@/lib/attachments";
import { formatSgtTimestamp } from "@/lib/format";
import { GRATITUDE_MORNING_DAYS, GRATITUDE_SEVERITIES } from "@/lib/gratitude";
import type { ActiveGratitude } from "@/lib/gratitude";
import type { ScoreJournalEntry } from "@/lib/score-history";
import { computeDailyScore, type DailyScore } from "@/lib/score";
import { recurrenceLabel } from "@/lib/recurrence";
import { dayMarkForDate } from "@/lib/sg-calendar";
import { sgtDateString } from "@/lib/time";
import type {
  Category,
  CategoryRow,
  GratitudeSeverity,
  JournalEntry,
  Severity,
  Task,
} from "@/lib/types";

type Dashboard = {
  today: string;
  todayEntry: JournalEntry | null;
  entries: JournalEntry[];
  tasks: Task[];
  backlog: Task[];
  finished: Task[];
  activeGratitudes: ActiveGratitude[];
  categories: CategoryRow[];
  dailyScore?: DailyScore;
  scoreHistory?: ScoreJournalEntry[];
  attachmentsByJournalId?: Record<string, AttachmentMeta[]>;
  attachmentsByTaskId?: Record<string, AttachmentMeta[]>;
};

type ActivityRow = {
  id: string;
  action: string;
  summary: string;
  created_at: string;
};

type Me = {
  name: string;
  email?: string | null;
  simulated?: boolean;
  persistence?: "postgres" | "local-file";
  stayLoggedIn?: boolean;
  profile?: {
    firstSeenAt: string;
    lastSeenAt: string;
    visitCount: number;
  };
  activity?: ActivityRow[];
  todaySgt: string;
  restDay?: boolean;
  restReason?: "weekend" | "public_holiday" | null;
  restLabel?: string | null;
  restWeekend?: boolean;
  restMessage?: string;
  dayMark?: {
    kind: "weekend" | "public_holiday";
    mark: string;
    detail: string;
    weekend: boolean;
  } | null;
  promptsActive?: boolean;
  eveningDue: boolean;
  morningWindow: boolean;
  schedules: {
    eveningPrompt: string;
    morningGratitude: string;
    weeklyReview?: string;
    skipPromptsOn?: string;
  };
};

type IntentionDraft = { key: string; category: Category; title: string; severity: Severity };

type PostponePanel = {
  category: Category;
  categoryLabel: string;
  prompt: string;
  backlogDraft: string;
  backlogSeverity: Severity;
  recommendations: { id: string; title: string; severity: Severity; reason: string }[];
  selected: Record<string, boolean>;
};

const TASK_SEVERITIES: Severity[] = ["P0", "P1", "P2", "P3"];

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

function severityClass(s: string, mustDo = false) {
  if (mustDo) return "sev must";
  return `sev ${s.toLowerCase()}`;
}

function newIntention(category: Category = "work_learn"): IntentionDraft {
  return {
    key: crypto.randomUUID(),
    category,
    title: "",
    severity: category === "freedom" ? "P2" : "P1",
  };
}

export function EventideApp() {
  const [me, setMe] = useState<Me | null>(null);
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [panel, setPanel] = useState<PostponePanel | null>(null);

  const [intentions, setIntentions] = useState<IntentionDraft[]>([
    newIntention("work_learn"),
    newIntention("freedom"),
  ]);
  const [gratitudeText, setGratitudeText] = useState("");
  const [gratitudeSeverity, setGratitudeSeverity] = useState<GratitudeSeverity>("P2");
  const [writeOnRestDay, setWriteOnRestDay] = useState(false);
  const [pendingAttachments, setPendingAttachments] = useState<PendingFile[]>([]);

  const refresh = useCallback(async () => {
    setError(null);
    const [meRes, dashRes] = await Promise.all([
      fetch("/api/me", { cache: "no-store" }),
      fetch("/api/journal", { cache: "no-store" }),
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
    startTransition(() => {
      setMe(meJson);
      setData(dashJson);
      if (dashJson.todayEntry) {
        setGratitudeText(dashJson.todayEntry.gratitude_text || "");
        if (dashJson.todayEntry.gratitude_severity) {
          setGratitudeSeverity(dashJson.todayEntry.gratitude_severity);
        }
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

  const todayForScore = data?.today ?? me?.todaySgt ?? "";
  const liveScore = computeDailyScore(
    [...(data?.tasks ?? []), ...(data?.finished ?? [])],
    todayForScore,
    (iso) => sgtDateString(new Date(iso)),
  );

  useEffect(() => {
    document.documentElement.dataset.scoreBand = liveScore.band;
    document.body.dataset.scoreBand = liveScore.band;
    return () => {
      delete document.documentElement.dataset.scoreBand;
      delete document.body.dataset.scoreBand;
    };
  }, [liveScore.band]);

  async function submitEvening(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/journal", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          gratitudeText,
          gratitudeSeverity,
          intentions: intentions
            .filter((i) => i.title.trim())
            .map(({ category, title, severity }) => ({ category, title, severity })),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not save.");
        return;
      }
      const entryId = json.entry?.id as string | undefined;
      if (entryId && pendingAttachments.length > 0) {
        for (const item of pendingAttachments) {
          const uploaded = await uploadAttachmentFile({
            file: item.file,
            journalEntryId: entryId,
          });
          if (!uploaded.ok) {
            setError(uploaded.error);
            break;
          }
          if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
        }
        setPendingAttachments([]);
      }
      const days = json.gratitudeMornings ?? GRATITUDE_MORNING_DAYS[gratitudeSeverity];
      setToast(`Saved. Gratitude will surface for ${days} morning${days === 1 ? "" : "s"}.`);
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function taskAction(
    id: string,
    action: "postpone" | "complete" | "reopen" | "toggle_before_work",
  ) {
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
      if (action === "postpone") {
        const selected: Record<string, boolean> = {};
        for (const r of json.recommendations ?? []) selected[r.id] = true;
        setPanel({
          category: json.category,
          categoryLabel: json.categoryLabel,
          prompt: json.prompt,
          backlogDraft: "",
          backlogSeverity: "P2",
          recommendations: json.recommendations ?? [],
          selected,
        });
        setToast(json.message);
      } else {
        setToast(json.message || (action === "reopen" ? "Reopened." : "Done."));
      }
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function submitPostponePanel() {
    if (!panel) return;
    setBusy(true);
    try {
      const titles = panel.backlogDraft
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      if (titles.length > 0) {
        for (const title of titles) {
          const res = await fetch("/api/tasks", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              action: "create_backlog",
              category: panel.category,
              title,
              severity: panel.backlogSeverity,
            }),
          });
          if (!res.ok) {
            const json = await res.json();
            setError(json.error || "Could not save backlog.");
            return;
          }
        }
      }
      const ids = Object.entries(panel.selected)
        .filter(([, on]) => on)
        .map(([id]) => id);
      if (ids.length > 0) {
        const res = await fetch("/api/tasks", {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ action: "promote_must", ids }),
        });
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || "Could not promote backlog.");
          return;
        }
        setToast(json.message);
      } else if (titles.length > 0) {
        setToast(`Added ${titles.length} backlog item${titles.length === 1 ? "" : "s"} to ${panel.categoryLabel}.`);
      }
      setPanel(null);
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  const openTasks = (data?.tasks ?? []).filter((t) => !t.is_backlog || t.must_do);
  const mustDos = openTasks.filter((t) => t.must_do);
  const beforeWork = openTasks.filter((t) => !t.must_do && t.before_work);
  const dueToday = openTasks.filter(
    (t) =>
      !t.must_do &&
      !t.before_work &&
      String(t.due_date).slice(0, 10) <= (data?.today ?? ""),
  );
  const upcoming = openTasks.filter(
    (t) =>
      !t.must_do &&
      !t.before_work &&
      String(t.due_date).slice(0, 10) > (data?.today ?? ""),
  );
  const backlog = data?.backlog ?? [];
  const finished = data?.finished ?? [];
  const activeGratitudes = data?.activeGratitudes ?? [];
  const categories = data?.categories ?? [];
  const categoryLabels = Object.fromEntries(categories.map((c) => [c.slug, c.label]));
  const categorySlugs = categories.map((c) => c.slug);
  const gratitudes = (data?.entries ?? []).filter((e) => e.gratitude_text.trim() !== "");
  const dailyScore = liveScore;

  return (
    <div className={`shell band-${dailyScore.band}`} data-score-band={dailyScore.band}>
      <div className="atmosphere" aria-hidden />
      <header className="topbar">
        <div>
          <p className="eyebrow">Asia/Singapore · daily ritual</p>
          <h1 className="brand">Eventide</h1>
        </div>
        <div className="top-meta">
          <span>{me?.name ?? "…"}</span>
          <span className="session-pill" title="Your Cursor identity keeps this journal attached across visits">
            {me?.stayLoggedIn ? "Stayed signed in" : "…"}
          </span>
          <span className="today-date-block">
            <span>{me ? dateLabel(me.todaySgt) : ""}</span>
            {me?.dayMark ? <DayMarkBadge mark={me.dayMark} /> : null}
          </span>
          <div
            className={`score-chip band-${dailyScore.band}`}
            title={`Weighted by severity / must-do. ${dailyScore.earned}/${dailyScore.possible} points today.`}
            aria-label={`Today’s score ${dailyScore.score} out of 100, ${dailyScore.band}`}
          >
            <span className="score-chip-label">Today</span>
            <strong className="score-chip-value">{dailyScore.score}</strong>
          </div>
        </div>
      </header>

      <NotificationScheduler />

      {toast && <div className="toast" role="status">{toast}</div>}
      {error && <div className="error-banner" role="alert">{error}</div>}
      {me?.restDay && me.restMessage && (
        <div className="rest-banner" role="status">
          <p>{me.restMessage}</p>
        </div>
      )}

      {panel && (
        <section className="postpone-panel" aria-label="Backlog after postpone">
          <h3>After postpone · {panel.categoryLabel}</h3>
          <p className="section-lede">{panel.prompt}</p>

          <label className="field">
            <span>Write backlog for {panel.categoryLabel} (one item per line)</span>
            <textarea
              value={panel.backlogDraft}
              onChange={(e) => setPanel({ ...panel, backlogDraft: e.target.value })}
              rows={3}
              placeholder="Ideas you still want in this category…"
            />
            <SeverityPicker
              value={panel.backlogSeverity}
              options={TASK_SEVERITIES}
              onChange={(s) => setPanel({ ...panel, backlogSeverity: s as Severity })}
              ariaLabel="Backlog severity"
            />
          </label>

          {panel.recommendations.length > 0 ? (
            <div className="recommend-block">
              <h4>Recommend as today’s must</h4>
              <p className="section-lede">
                Other backlog in {panel.categoryLabel}. Keep checked ones to lock as must-do for today.
              </p>
              <ul className="recommend-list">
                {panel.recommendations.map((r) => (
                  <li key={r.id}>
                    <label className="recommend-row">
                      <input
                        type="checkbox"
                        checked={Boolean(panel.selected[r.id])}
                        onChange={(e) =>
                          setPanel({
                            ...panel,
                            selected: { ...panel.selected, [r.id]: e.target.checked },
                          })
                        }
                      />
                      <span className={severityClass(r.severity)}>{r.severity}</span>
                      <div>
                        <p className="task-title">{r.title}</p>
                        <p className="task-meta">{r.reason}</p>
                      </div>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="empty">No other backlog in {panel.categoryLabel} yet — add lines above to seed it.</p>
          )}

          <div className="cta-row">
            <button type="button" className="btn-primary" disabled={busy} onClick={() => void submitPostponePanel()}>
              Save backlog &amp; apply
            </button>
            <button type="button" className="btn-ghost" disabled={busy} onClick={() => setPanel(null)}>
              Skip
            </button>
          </div>
        </section>
      )}

      <main className="main">
        <section className="hero">
          <h2 className="hero-title">Close the day bright. Aim tomorrow lighter. Keep what made you smile.</h2>
          <p className="hero-lede">
            {me?.restDay
              ? "Today is a quiet day in Singapore — no check-in prompts. Open evening only if you want to write."
              : "Evening intentions across Freedom, Work & learn, Relationship, Health, and Experience — plus ranked gratitude. Postpone opens backlog for that category and recommends today’s musts."}
          </p>
          <div className="cta-row">
            {me?.restDay ? (
              <a className="btn-ghost" href="#evening">
                Write anyway
              </a>
            ) : (
              <a className="btn-primary" href="#evening">
                Evening check-in
              </a>
            )}
            <a className="btn-ghost" href="#backlog">
              Backlog
            </a>
            <a className="btn-ghost" href="#manage">
              Manage
            </a>
          </div>
          <nav className="mobile-jump" aria-label="Jump to section">
            <a href="#tasks">Intentions</a>
            <a href="#score-journal">Scores</a>
            <a href="#work-timer">Work time</a>
            <a href="#cheer-ups">Cheer me up</a>
            <a href="#worry-corner">Worry corner</a>
            <a href="#morning-gratitude">Gratitude</a>
            <a href="#finished">Finished</a>
            <a href="#activity">Log</a>
          </nav>
        </section>

        <CheerUps busy={busy} onBusy={setBusy} onError={setError} onToast={setToast} />

        <WorryCorner busy={busy} onBusy={setBusy} onError={setError} onToast={setToast} />

        <section id="morning-gratitude" className="section">
          <h3>Morning light · active gratitude</h3>
          <p className="section-lede">
            P0 · 28 mornings · P1 · 21 · P2 · 14 · P3 · 7 · P4 · 1 — starting the morning after you write.
          </p>
          {activeGratitudes.length === 0 ? (
            <p className="empty">No gratitudes in an active morning window yet.</p>
          ) : (
            <ul className="gratitude-list">
              {activeGratitudes.map((entry) => (
                <li key={entry.id}>
                  <div className="gratitude-meta">
                    <span className={severityClass(entry.gratitude_severity)}>{entry.gratitude_severity}</span>
                    <time dateTime={String(entry.entry_date).slice(0, 10)}>
                      {dateLabel(entry.entry_date)}
                    </time>
                    <span className="gratitude-window">
                      {entry.mornings_remaining} morning
                      {entry.mornings_remaining === 1 ? "" : "s"} left · through{" "}
                      {dateLabel(entry.expires_on)}
                    </span>
                  </div>
                  <p>{entry.gratitude_text}</p>
                  <AttachmentThumbnails items={data?.attachmentsByJournalId?.[entry.id] ?? []} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="section" id="tasks">
          <h3>Open intentions</h3>
          <p className="section-lede">
            Postpone slides one day and opens backlog capture for that category. After three slips,
            severity climbs — then must do.
          </p>

          {mustDos.length > 0 && (
            <div className="task-group">
              <h4>Must do</h4>
              <TaskList
                tasks={mustDos}
                busy={busy}
                onAction={taskAction}
                labels={categoryLabels}
                attachmentsByTaskId={data?.attachmentsByTaskId}
              />
            </div>
          )}
          {beforeWork.length > 0 && (
            <div className="task-group">
              <h4>Before work</h4>
              <TaskList
                tasks={beforeWork}
                busy={busy}
                onAction={taskAction}
                labels={categoryLabels}
                attachmentsByTaskId={data?.attachmentsByTaskId}
              />
            </div>
          )}
          {dueToday.length > 0 && (
            <div className="task-group">
              <h4>Due today</h4>
              <TaskList
                tasks={dueToday}
                busy={busy}
                onAction={taskAction}
                labels={categoryLabels}
                attachmentsByTaskId={data?.attachmentsByTaskId}
              />
            </div>
          )}
          {upcoming.length > 0 && (
            <div className="task-group">
              <h4>Upcoming</h4>
              <TaskList
                tasks={upcoming}
                busy={busy}
                onAction={taskAction}
                labels={categoryLabels}
                attachmentsByTaskId={data?.attachmentsByTaskId}
              />
            </div>
          )}
          {openTasks.length === 0 && (
            <p className="empty">No scheduled intentions yet — add them in tonight&apos;s check-in.</p>
          )}
        </section>

        <section className="section" id="backlog">
          <h3>Backlog by category</h3>
          <p className="section-lede">
            Filled when you postpone. Promote items to today’s must from the postpone panel, or keep
            them waiting here.
          </p>
          {backlog.length === 0 ? (
            <p className="empty">Backlog is empty. Postpone a task to start capturing category ideas.</p>
          ) : (
            <ul className="task-list">
              {backlog.map((task) => (
                <li key={task.id} className="task">
                  <div className="task-main">
                    <TaskCompleteToggle
                      checked={false}
                      disabled={busy}
                      label={`Mark ${task.title} complete`}
                      onToggle={() => void taskAction(task.id, "complete")}
                    />
                    <span className={severityClass(task.severity)}>{task.severity}</span>
                    <div>
                      <p className="task-title">{task.title}</p>
                      <p className="task-meta">
                        {categoryLabels[task.kind] ?? task.kind} · backlog · created{" "}
                        {formatSgtTimestamp(task.created_at)} SGT
                      </p>
                    </div>
                  </div>
                  <div className="task-actions">
                    <button
                      type="button"
                      className="btn-secondary"
                      disabled={busy}
                      onClick={() =>
                        void (async () => {
                          setBusy(true);
                          try {
                            const res = await fetch("/api/tasks", {
                              method: "PATCH",
                              headers: { "content-type": "application/json" },
                              body: JSON.stringify({ action: "promote_must", ids: [task.id] }),
                            });
                            const json = await res.json();
                            if (!res.ok) {
                              setError(json.error || "Could not promote.");
                              return;
                            }
                            setToast(json.message);
                            await refresh();
                          } finally {
                            setBusy(false);
                          }
                        })()
                      }
                    >
                      Make today’s must
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="section" id="finished">
          <h3>Finished</h3>
          <p className="section-lede">
            Each task keeps the SGT timestamp when you created it and when you marked it done.
          </p>
          {finished.length === 0 ? (
            <p className="empty">Nothing finished yet — check a task to stamp the finish time.</p>
          ) : (
            <ul className="task-list">
              {finished.map((task) => (
                <li key={task.id} className="task finished-task">
                  <div className="task-main">
                    <TaskCompleteToggle
                      checked
                      disabled={busy}
                      label={`Reopen ${task.title}`}
                      onToggle={() => void taskAction(task.id, "reopen")}
                    />
                    <span className={severityClass(task.severity)}>DONE</span>
                    <div>
                      <p className="task-title">{task.title}</p>
                      <p className="task-meta">
                        {categoryLabels[task.kind] ?? task.kind} · created{" "}
                        {formatSgtTimestamp(task.created_at)} SGT · finished{" "}
                        {formatSgtTimestamp(task.finished_at)} SGT
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <WorkTimer busy={busy} onBusy={setBusy} onError={setError} onToast={setToast} />

        <section className="section" id="score-journal">
          <h3>Score journal</h3>
          <p className="section-lede">
            Every SGT day keeps a lasting score row. Completing or reopening tasks updates today; past
            days stay in history.
          </p>
          {(data?.scoreHistory ?? []).length === 0 ? (
            <p className="empty">No scores recorded yet — check a task or open Eventide to stamp today.</p>
          ) : (
            <ul className="score-history">
              {(data?.scoreHistory ?? []).map((row) => {
                const mark = dayMarkForDate(String(row.score_date).slice(0, 10));
                return (
                <li key={row.id} className={`score-history-row band-${row.band}`}>
                  <div className="score-history-main">
                    <time dateTime={row.score_date}>{dateLabel(row.score_date)}</time>
                    {mark ? <DayMarkBadge mark={mark} compact /> : null}
                    <span className={`score-history-band band-${row.band}`}>{row.band}</span>
                  </div>
                  <strong className="score-history-value">{row.score}</strong>
                  <p className="task-meta">
                    {row.completed_count} done · {row.open_count} open · {row.earned}/{row.possible}{" "}
                    pts · updated {formatSgtTimestamp(row.updated_at)} SGT
                  </p>
                </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="section" id="activity">
          <h3>Session &amp; activity log</h3>
          <p className="section-lede">
            You stay signed in through Cursor. Every input, completion, and edit is stored under your
            account
            {me?.persistence === "postgres"
              ? " in durable Postgres"
              : " in a local durable database"}
            .
          </p>
          {me?.profile ? (
            <dl className="session-meta">
              <div>
                <dt>Visits</dt>
                <dd>{me.profile.visitCount}</dd>
              </div>
              <div>
                <dt>First seen</dt>
                <dd>{formatSgtTimestamp(me.profile.firstSeenAt)} SGT</dd>
              </div>
              <div>
                <dt>Last seen</dt>
                <dd>{formatSgtTimestamp(me.profile.lastSeenAt)} SGT</dd>
              </div>
              <div>
                <dt>Storage</dt>
                <dd>{me.persistence === "postgres" ? "Postgres (published)" : "Local file store"}</dd>
              </div>
              {me.email ? (
                <div>
                  <dt>Signed in as</dt>
                  <dd>{me.email}</dd>
                </div>
              ) : null}
            </dl>
          ) : null}
          {(me?.activity ?? []).length === 0 ? (
            <p className="empty">No interactions logged yet — save a check-in or toggle a task.</p>
          ) : (
            <ul className="activity-list">
              {(me?.activity ?? []).map((row) => (
                <li key={row.id} className="activity-row">
                  <code className="activity-action">{row.action}</code>
                  <p className="activity-summary">{row.summary}</p>
                  <time className="task-meta" dateTime={row.created_at}>
                    {formatSgtTimestamp(row.created_at)} SGT
                  </time>
                </li>
              ))}
            </ul>
          )}
        </section>

        <ManagePanel
          categories={categories}
          tasks={data?.tasks ?? []}
          finished={finished}
          gratitudes={gratitudes}
          today={data?.today ?? me?.todaySgt ?? ""}
          attachmentsByJournalId={data?.attachmentsByJournalId}
          attachmentsByTaskId={data?.attachmentsByTaskId}
          busy={busy}
          onBusy={setBusy}
          onError={setError}
          onToast={setToast}
          onRefresh={refresh}
        />

        <section className="section evening" id="evening">
          <h3>Evening check-in</h3>
          <p className="section-lede">
            {me?.restDay
              ? me.restMessage ||
                "Quiet day — no prompts. You can still write if you want."
              : me?.eveningDue
                ? "It is after 10:00 pm SGT — write intentions and a ranked gratitude."
                : "You can write anytime; weekday reminders fire near 10:00 pm SGT (skipped on weekends and Singapore public holidays)."}
          </p>

          {me?.restDay && !writeOnRestDay ? (
            <div className="cta-row">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setWriteOnRestDay(true)}
              >
                Write anyway
              </button>
            </div>
          ) : (
          <form className="evening-form" onSubmit={(e) => void submitEvening(e)}>
            {intentions.map((item, index) => (
              <div className="field intention-row" key={item.key}>
                <div className="intention-head">
                  <span>Intention {index + 1}</span>
                  {intentions.length > 1 && (
                    <button
                      type="button"
                      className="linkish"
                      onClick={() => setIntentions(intentions.filter((i) => i.key !== item.key))}
                    >
                      Remove
                    </button>
                  )}
                </div>
                <select
                  value={categorySlugs.includes(item.category) ? item.category : categorySlugs[0] ?? ""}
                  onChange={(e) =>
                    setIntentions(
                      intentions.map((i) =>
                        i.key === item.key ? { ...i, category: e.target.value } : i,
                      ),
                    )
                  }
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <textarea
                  value={item.title}
                  onChange={(e) =>
                    setIntentions(
                      intentions.map((i) => (i.key === item.key ? { ...i, title: e.target.value } : i)),
                    )
                  }
                  rows={2}
                  placeholder={`One thing for ${(categoryLabels[item.category] ?? item.category).toLowerCase()}…`}
                />
                <SeverityPicker
                  value={item.severity}
                  options={TASK_SEVERITIES}
                  onChange={(s) =>
                    setIntentions(
                      intentions.map((i) =>
                        i.key === item.key ? { ...i, severity: s as Severity } : i,
                      ),
                    )
                  }
                />
              </div>
            ))}

            <button
              type="button"
              className="btn-secondary"
              onClick={() =>
                setIntentions([
                  ...intentions,
                  newIntention(categorySlugs[0] ?? "work_learn"),
                ])
              }
            >
              Add another category
            </button>

            <label className="field">
              <span>
                One thing I am grateful for · mornings {GRATITUDE_MORNING_DAYS[gratitudeSeverity]}
              </span>
              <textarea
                value={gratitudeText}
                onChange={(e) => setGratitudeText(e.target.value)}
                rows={2}
                placeholder="A quiet dinner, a clear decision, someone’s patience…"
                required
              />
              <SeverityPicker
                value={gratitudeSeverity}
                options={GRATITUDE_SEVERITIES}
                onChange={(s) => setGratitudeSeverity(s as GratitudeSeverity)}
                ariaLabel="Gratitude severity"
              />
            </label>

            <AttachmentsPanel
              journalEntryId={data?.todayEntry?.id ?? null}
              attachments={
                data?.todayEntry?.id
                  ? (data.attachmentsByJournalId?.[data.todayEntry.id] ?? [])
                  : []
              }
              pending={pendingAttachments}
              onPendingChange={setPendingAttachments}
              immediate={Boolean(data?.todayEntry?.id)}
              busy={busy}
              onBusy={setBusy}
              onError={setError}
              onToast={setToast}
              onChanged={() => void refresh()}
            />

            <button className="btn-primary" type="submit" disabled={busy}>
              {busy ? "Saving…" : "Save tonight’s Eventide"}
            </button>
          </form>
          )}
        </section>

        <section className="section rules">
          <h3>How ranking &amp; backlog work</h3>
          <ol>
            <li>Categories are yours to add, edit, or delete in Manage (defaults seed on first open).</li>
            <li>
              Gratitude P0–P4 resurfaces for 28 / 21 / 14 / 7 / 1 mornings after you write it.
            </li>
            <li>
              Postpone a task → write backlog in that category; Eventide recommends promoting other
              backlog items there to today’s must.
            </li>
            <li>After three slips: P3→P2→P1→P0→must do for scheduled intentions.</li>
            <li>
              Friday 17:00 SGT push: completed task count and gratitude lodged Mon–Fri (keep Eventide
              open or pinned with notifications enabled).
            </li>
            <li>
              Daily score weights must-do / P0–P3 as you check tasks off. Theme shifts red (≤60),
              yellow (61–85), or green (86–100). Each day is journaled and kept in Score history.
            </li>
            <li>
              Weekends and Singapore public holidays: no evening or morning prompts — write only if
              you want to.
            </li>
            <li>
              Recurring tasks can repeat daily, weekly, or monthly from a date you pick. Completing
              one schedules the next occurrence.
            </li>
            <li>
              Work timer: start / pause / resume through the day. Totals journal by SGT day — green
              within 4 hours, yellow past 4, red past 6.
            </li>
            <li>
              Attach photos or files (images, PDF, text) to tonight’s check-in and to tasks in Manage.
            </li>
            <li>
              Things that cheer me up: keep a living list of what you love to do — and why it’s worth
              loving.
            </li>
            <li>
              Worry corner: write each worry, then list what you can do and what is out of your
              control.
            </li>
          </ol>
        </section>
      </main>
    </div>
  );
}

function DayMarkBadge({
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

function SeverityPicker({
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

function TaskCompleteToggle({
  checked,
  disabled,
  label,
  onToggle,
}: {
  checked: boolean;
  disabled: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <label className="task-check">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        aria-label={label}
        onChange={() => onToggle()}
      />
      <span className="task-check-box" aria-hidden="true" />
    </label>
  );
}

function AttachmentThumbnails({ items }: { items: AttachmentMeta[] }) {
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

function TaskList({
  tasks,
  busy,
  onAction,
  labels,
  attachmentsByTaskId,
}: {
  tasks: Task[];
  busy: boolean;
  onAction: (
    id: string,
    action: "postpone" | "complete" | "reopen" | "toggle_before_work",
  ) => void;
  labels: Record<string, string>;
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
              label={`Mark ${task.title} complete`}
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
              <p className="task-title">{task.title}</p>
              <p className="task-meta">
                {labels[task.kind] ?? task.kind} · due {dateLabel(task.due_date)}
                {task.before_work ? " · before work" : ""}
                {task.recurrence && task.recurrence !== "none"
                  ? ` · ${recurrenceLabel(task.recurrence, task.repeat_date)}`
                  : ""}{" "}
                · slips {task.postpone_count}/3 · created {formatSgtTimestamp(task.created_at)} SGT
              </p>
              <AttachmentThumbnails items={attachmentsByTaskId?.[task.id] ?? []} />
            </div>
          </div>
          <div className="task-actions">
            <button
              type="button"
              className={task.before_work ? "btn-secondary" : "btn-ghost"}
              disabled={busy}
              onClick={() => onAction(task.id, "toggle_before_work")}
            >
              {task.before_work ? "Clear before work" : "Before work"}
            </button>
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
          </div>
        </li>
      ))}
    </ul>
  );
}
