"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { NotificationScheduler } from "./NotificationScheduler";
import { useEventide } from "./EventideProvider";
import { dateLabel, DayMarkBadge, SeverityPicker } from "./eventide-ui";
import { NAV_ITEMS } from "./nav";
import { NavIcon } from "./NavIcon";
import { TASK_SEVERITIES } from "./EventideProvider";
import type { Severity } from "@/lib/types";
import { severityClass } from "./eventide-ui";

function navActive(pathname: string, href: string) {
  return href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`);
}

export function AppChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const menuId = useId();
  const [menuOpen, setMenuOpen] = useState(false);
  const menubarRef = useRef<HTMLElement>(null);
  const {
    me,
    signedOut,
    error,
    toast,
    busy,
    panel,
    liveScore,
    setPanel,
    setError,
    submitPostponePanel,
    signOut,
  } = useEventide();
  const dailyScore = liveScore;

  useEffect(() => {
    setMenuOpen(false);
    document.body.style.overflow = "";
  }, [pathname]);

  useEffect(() => {
    const active = menubarRef.current?.querySelector<HTMLElement>(".menubar-link.active");
    active?.scrollIntoView({ inline: "nearest", block: "nearest", behavior: "smooth" });
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) {
      document.body.style.overflow = "";
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const sessionLabel =
    me?.authMethod === "password"
      ? "Email"
      : me?.stayLoggedIn
        ? "Cursor"
        : null;

  return (
    <div className={`shell band-${dailyScore.band}`} data-score-band={dailyScore.band}>
      <div className="atmosphere" aria-hidden />
      <header className="topbar">
        <div className="topbar-row">
          <div className="topbar-leading">
            <button
              type="button"
              className={`hamburger${menuOpen ? " open" : ""}`}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls={menuId}
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span aria-hidden />
              <span aria-hidden />
              <span aria-hidden />
            </button>
            <Link href="/" className="brand-link" onClick={() => setMenuOpen(false)}>
              <span className="brand-kicker">SGT ritual</span>
              <span className="brand-lockup">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="brand-mark"
                  src="/logo.png"
                  width={44}
                  height={44}
                  alt=""
                  decoding="async"
                />
                <h1 className="brand">Eventide</h1>
              </span>
            </Link>
          </div>

          <div className="topbar-trailing">
            <div
              className={`score-chip band-${dailyScore.band}`}
              title={`Weighted by severity / must-do. ${dailyScore.earned}/${dailyScore.possible} points today. Starts at 0.`}
              aria-label={`Today’s score ${dailyScore.score} out of 100, ${dailyScore.band}`}
            >
              <span className="score-chip-label">Today</span>
              <strong className="score-chip-value">{dailyScore.score}</strong>
            </div>
            {signedOut ? (
              <Link className="btn-secondary top-auth-btn" href="/signin">
                Sign in
              </Link>
            ) : (
              <button
                type="button"
                className="btn-ghost top-auth-btn"
                disabled={busy}
                onClick={() => void signOut()}
              >
                Sign out
              </button>
            )}
          </div>
        </div>

        <div className="topbar-sub">
          <span className="topbar-who">
            {signedOut ? "Guest" : (me?.name ?? "…")}
            {!signedOut && sessionLabel ? (
              <span
                className="session-pill"
                title={
                  me?.authMethod === "password"
                    ? "Signed in with email and password"
                    : "Your Cursor identity keeps this journal attached across visits"
                }
              >
                {sessionLabel}
              </span>
            ) : null}
          </span>
          <span className="topbar-sub-sep" aria-hidden>
            ·
          </span>
          <span className="today-date-block">
            <span>{me ? dateLabel(me.todaySgt) : ""}</span>
            {me?.dayMark ? <DayMarkBadge mark={me.dayMark} /> : null}
          </span>
        </div>
      </header>

      <nav ref={menubarRef} className="menubar menubar-desktop" aria-label="Primary">
        {NAV_ITEMS.map((item) => {
          const active = navActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={active ? "menubar-link active" : "menubar-link"}
              aria-current={active ? "page" : undefined}
              prefetch
            >
              <NavIcon icon={item.icon} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div
        className={`menu-drawer-backdrop${menuOpen ? " open" : ""}`}
        aria-hidden={!menuOpen}
        onClick={() => setMenuOpen(false)}
      />
      <nav
        id={menuId}
        className={`menu-drawer${menuOpen ? " open" : ""}`}
        aria-label="Primary mobile"
        aria-hidden={!menuOpen}
        inert={!menuOpen ? true : undefined}
      >
        <div className="menu-drawer-head">
          <p className="menu-drawer-title">Navigate</p>
          <button
            type="button"
            className="menu-drawer-close"
            aria-label="Close menu"
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => setMenuOpen(false)}
          >
            Close
          </button>
        </div>
        <ul className="menu-drawer-list">
          {NAV_ITEMS.map((item) => {
            const active = navActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={active ? "menu-drawer-link active" : "menu-drawer-link"}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  tabIndex={menuOpen ? 0 : -1}
                >
                  <NavIcon icon={item.icon} />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {!signedOut && <NotificationScheduler />}

      {toast && <div className="toast" role="status">{toast}</div>}
      {error && (
        <div className="error-banner" role="alert">
          {error}{" "}
          <button type="button" className="linkish" onClick={() => setError(null)}>
            Dismiss
          </button>
        </div>
      )}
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
            <button
              type="button"
              className="btn-primary"
              disabled={busy}
              onClick={() => void submitPostponePanel()}
            >
              Save backlog &amp; apply
            </button>
            <button type="button" className="btn-ghost" disabled={busy} onClick={() => setPanel(null)}>
              Skip
            </button>
          </div>
        </section>
      )}

      <main className="main">{children}</main>
    </div>
  );
}
