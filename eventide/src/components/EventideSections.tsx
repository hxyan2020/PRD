"use client";

import Link from "next/link";
import { AttachmentsPanel } from "./AttachmentsPanel";
import { CheerUps } from "./CheerUps";
import { ManagePanel } from "./ManagePanel";
import { WorkTimer } from "./WorkTimer";
import { WorryCorner } from "./WorryCorner";
import {
  newIntention,
  TASK_SEVERITIES,
  useEventide,
} from "./EventideProvider";
import {
  AttachmentThumbnails,
  dateLabel,
  DayMarkBadge,
  severityClass,
  SeverityPicker,
  TaskCompleteToggle,
  TaskList,
} from "./eventide-ui";
import { formatSgtTimestamp } from "@/lib/format";
import { GRATITUDE_MORNING_DAYS, GRATITUDE_SEVERITIES } from "@/lib/gratitude";
import { dayMarkForDate } from "@/lib/sg-calendar";
import type { GratitudeSeverity, Severity } from "@/lib/types";

function NeedSignIn() {
  return (
    <section className="section">
      <h3>Sign in to continue</h3>
      <p className="section-lede">
        Create an account with email and password, or open Eventide through Cursor when publishing as
        a private app.
      </p>
      <div className="cta-row">
        <Link className="btn-primary" href="/signin">
          Sign in
        </Link>
      </div>
    </section>
  );
}

export function HomeSection() {
  const { me, signedOut, liveScore } = useEventide();
  if (signedOut) return <NeedSignIn />;
  return (
    <section className="hero">
      <h2 className="hero-title">Close the day bright. Aim tomorrow lighter. Keep what made you smile.</h2>
      <p className="hero-lede">
        {me?.restDay
          ? "Today is a quiet day in Singapore — no check-in prompts. Open evening only if you want to write."
          : "Evening intentions across Freedom, Work & learn, Relationship, Health, and Experience — plus ranked gratitude. Postpone opens backlog for that category and recommends today’s musts."}
      </p>
      <p className="section-lede">
        Today’s score starts at <strong>0</strong> and rises as you complete weighted intentions
        (currently {liveScore.score}).
      </p>
      <div className="cta-row">
        {me?.restDay ? (
          <Link className="btn-ghost" href="/evening">
            Write anyway
          </Link>
        ) : (
          <Link className="btn-primary" href="/evening">
            Evening check-in
          </Link>
        )}
        <Link className="btn-ghost" href="/intentions">
          Intentions
        </Link>
        <Link className="btn-ghost" href="/manage">
          Manage
        </Link>
      </div>
    </section>
  );
}

export function IntentionsSection() {
  const {
    signedOut,
    busy,
    mustDos,
    beforeWork,
    dueToday,
    upcoming,
    openTasks,
    taskAction,
    categoryLabels,
    data,
  } = useEventide();
  if (signedOut) return <NeedSignIn />;
  return (
    <section className="section">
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
  );
}

export function BacklogSection() {
  const { signedOut, busy, backlog, taskAction, categoryLabels } = useEventide();
  if (signedOut) return <NeedSignIn />;
  return (
    <section className="section">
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
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function GratitudeSection() {
  const { signedOut, activeGratitudes, data } = useEventide();
  if (signedOut) return <NeedSignIn />;
  return (
    <section className="section">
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
  );
}

export function CheerUpsSection() {
  const { signedOut, busy, setBusy, setError, setToast } = useEventide();
  if (signedOut) return <NeedSignIn />;
  return <CheerUps busy={busy} onBusy={setBusy} onError={setError} onToast={setToast} />;
}

export function WorriesSection() {
  const { signedOut, busy, setBusy, setError, setToast } = useEventide();
  if (signedOut) return <NeedSignIn />;
  return <WorryCorner busy={busy} onBusy={setBusy} onError={setError} onToast={setToast} />;
}

export function WorkTimeSection() {
  const { signedOut, busy, setBusy, setError, setToast } = useEventide();
  if (signedOut) return <NeedSignIn />;
  return <WorkTimer busy={busy} onBusy={setBusy} onError={setError} onToast={setToast} />;
}

export function ScoresSection() {
  const { signedOut, data } = useEventide();
  if (signedOut) return <NeedSignIn />;
  return (
    <section className="section">
      <h3>Score journal</h3>
      <p className="section-lede">
        Every SGT day keeps a lasting score row. The day starts at 0 and updates as you complete or
        reopen tasks; past days stay in history.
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
  );
}

export function FinishedSection() {
  const { signedOut, busy, finished, taskAction, categoryLabels } = useEventide();
  if (signedOut) return <NeedSignIn />;
  return (
    <section className="section">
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
  );
}

export function ActivitySection() {
  const { signedOut, me } = useEventide();
  if (signedOut) return <NeedSignIn />;
  return (
    <section className="section">
      <h3>Session &amp; activity log</h3>
      <p className="section-lede">
        Stay signed in with email and password, or through Cursor. Every input, completion, and edit
        is stored under your account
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
  );
}

export function ManageSection() {
  const {
    signedOut,
    categories,
    data,
    finished,
    gratitudes,
    me,
    busy,
    setBusy,
    setError,
    setToast,
    refresh,
  } = useEventide();
  if (signedOut) return <NeedSignIn />;
  return (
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
  );
}

export function EveningSection() {
  const {
    signedOut,
    me,
    data,
    busy,
    intentions,
    setIntentions,
    gratitudeText,
    setGratitudeText,
    gratitudeSeverity,
    setGratitudeSeverity,
    writeOnRestDay,
    setWriteOnRestDay,
    pendingAttachments,
    setPendingAttachments,
    setBusy,
    setError,
    setToast,
    refresh,
    submitEvening,
    categories,
    categoryLabels,
    categorySlugs,
  } = useEventide();
  if (signedOut) return <NeedSignIn />;
  return (
    <section className="section evening">
      <h3>Evening check-in</h3>
      <p className="section-lede">
        {me?.restDay
          ? me.restMessage || "Quiet day — no prompts. You can still write if you want."
          : me?.eveningDue
            ? "It is after 10:00 pm SGT — write intentions and a ranked gratitude."
            : "You can write anytime; weekday reminders fire near 10:00 pm SGT (skipped on weekends and Singapore public holidays)."}
      </p>

      {me?.restDay && !writeOnRestDay ? (
        <div className="cta-row">
          <button type="button" className="btn-secondary" onClick={() => setWriteOnRestDay(true)}>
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
                      i.key === item.key
                        ? { ...i, category: e.target.value as typeof i.category }
                        : i,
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
              setIntentions([...intentions, newIntention(categorySlugs[0] ?? "work_learn")])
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
              data?.todayEntry?.id ? (data.attachmentsByJournalId?.[data.todayEntry.id] ?? []) : []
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
  );
}

export function GuideSection() {
  return (
    <section className="section rules">
      <h3>How ranking &amp; backlog work</h3>
      <ol>
        <li>Categories are yours to add, edit, or delete in Manage (defaults seed on first open).</li>
        <li>Gratitude P0–P4 resurfaces for 28 / 21 / 14 / 7 / 1 mornings after you write it.</li>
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
          Daily score starts at 0 and weights must-do / P0–P3 as you check tasks off. Theme shifts
          red (≤60), yellow (61–85), or green (86–100). Each day is journaled and kept in Score
          history.
        </li>
        <li>
          Weekends and Singapore public holidays: no evening or morning prompts — write only if you
          want to.
        </li>
        <li>
          Recurring tasks can repeat daily, weekly, or monthly from a date you pick. Completing one
          schedules the next occurrence.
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
          Worry corner: write each worry, then list what you can do and what is out of your control.
        </li>
        <li>Mark intentions as before work so they sit ahead of due-today and upcoming.</li>
        <li>Sign in with email and password (or Cursor) — each section lives on its own page.</li>
      </ol>
    </section>
  );
}
