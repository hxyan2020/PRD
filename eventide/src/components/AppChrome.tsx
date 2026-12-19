"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { NotificationScheduler } from "./NotificationScheduler";
import { OfflineSupport } from "./OfflineSupport";
import { useDuskline } from "./DusklineProvider";
import { dateLabel, DayMarkBadge } from "./duskline-ui";
import { NAV_ITEMS } from "./nav";
import { NavIcon } from "./NavIcon";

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
    liveScore,
    setError,
    signOut,
  } = useDuskline();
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
      <div className="chrome-sticky">
        <header className="topbar">
          <div className="topbar-row">
            <div className="topbar-leading">
              <Link href="/" className="brand-link" onClick={() => setMenuOpen(false)}>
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
                  <h1 className="brand">Duskline</h1>
                </span>
              </Link>
            </div>

            <div className="topbar-trailing">
              <div
                className={`score-chip band-${dailyScore.band}`}
                title={`Starts at 0 each SGT day (resets at 23:59 → 00:00 SGT). Each completed journal adds its must-do / P-level points (now ${dailyScore.earned} earned; ${dailyScore.possible} on today’s plate). Capped at 100.`}
                aria-label={`Today’s score ${dailyScore.score} out of 100, ${dailyScore.band}`}
              >
                <span className="score-chip-label">Today</span>
                <strong className="score-chip-value">{dailyScore.score}</strong>
              </div>
              {signedOut ? (
                <Link className="btn-secondary top-auth-btn top-auth-desktop" href="/signin">
                  Sign in
                </Link>
              ) : (
                <button
                  type="button"
                  className="btn-ghost top-auth-btn top-auth-desktop"
                  disabled={busy}
                  onClick={() => void signOut()}
                >
                  Sign out
                </button>
              )}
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
            </div>
          </div>

          <div className="topbar-sub topbar-sub-desktop">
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
      </div>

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
          <p className="menu-drawer-title">Menu</p>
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
        <div className="menu-drawer-identity">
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
          <span className="today-date-block">
            <span>{me ? dateLabel(me.todaySgt) : ""}</span>
            {me?.dayMark ? <DayMarkBadge mark={me.dayMark} /> : null}
          </span>
          {signedOut ? (
            <Link
              className="btn-secondary menu-drawer-auth"
              href="/signin"
              onClick={() => setMenuOpen(false)}
              tabIndex={menuOpen ? 0 : -1}
            >
              Sign in
            </Link>
          ) : (
            <button
              type="button"
              className="btn-ghost menu-drawer-auth"
              disabled={busy}
              tabIndex={menuOpen ? 0 : -1}
              onClick={() => {
                setMenuOpen(false);
                void signOut();
              }}
            >
              Sign out
            </button>
          )}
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
      {!signedOut && <OfflineSupport />}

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

      <main className="main">{children}</main>
    </div>
  );
}
