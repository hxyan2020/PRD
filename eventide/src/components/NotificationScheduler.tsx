"use client";

import { useEffect, useRef, useState } from "react";
import { plainTextFromHtml } from "@/lib/rich-text";
import { isRestDay } from "@/lib/sg-calendar";
import { isWeeklySummaryWindow } from "@/lib/weekly";
import { useDuskline } from "./DusklineProvider";

const EVENING_KEY = "duskline:last-evening-notify";
const MORNING_KEY = "duskline:last-morning-notify";
const WEEKLY_KEY = "duskline:last-weekly-notify";
const DISMISS_KEY = "duskline:notify-banner-dismissed";

type BannerMode = "ask" | "ios-install" | "denied" | "hidden";

function sgtParts(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Singapore",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  const weekdayName = get("weekday");
  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    hour: Number(get("hour")),
    minute: Number(get("minute")),
    weekday: weekdayMap[weekdayName] ?? -1,
  };
}

function isIosDevice() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  if (/iPad|iPhone|iPod/.test(ua)) return true;
  // iPadOS desktop UA
  return navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
}

function isStandaloneDisplay() {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true;
}

function notificationApiAvailable() {
  return typeof window !== "undefined" && "Notification" in window;
}

/** Safari may still use the callback form; normalize to a Promise. */
function requestNotificationPermission(): Promise<NotificationPermission> {
  try {
    const result = Notification.requestPermission();
    if (result != null && typeof (result as Promise<NotificationPermission>).then === "function") {
      return result as Promise<NotificationPermission>;
    }
  } catch {
    // Fall through to callback form.
  }
  return new Promise((resolve) => {
    try {
      Notification.requestPermission((permission) => resolve(permission));
    } catch {
      resolve(Notification.permission);
    }
  });
}

async function fetchMorningGratitudes(): Promise<{ text: string; severity: string }[]> {
  try {
    const res = await fetch("/api/journal?morningGratitude=1", { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.entries ?? [])
      .map((e: { gratitude_text: string; gratitude_severity: string }) => ({
        text: plainTextFromHtml(e.gratitude_text),
        severity: e.gratitude_severity,
      }))
      .filter((e: { text: string }) => Boolean(e.text));
  } catch {
    return [];
  }
}

async function fetchWeeklySummaryBody(): Promise<string> {
  try {
    const res = await fetch("/api/weekly-summary", { cache: "no-store" });
    if (!res.ok) return "Could not load this week’s Duskline summary.";
    const data = await res.json();
    return (
      data.notificationBody ||
      `${data.completedCount ?? 0} tasks completed. ${(data.gratitudes ?? []).length} gratitude entries.`
    );
  } catch {
    return "Could not load this week’s Duskline summary.";
  }
}

function resolveBannerMode(): BannerMode {
  if (typeof window === "undefined") return "hidden";
  try {
    if (localStorage.getItem(DISMISS_KEY) === "1") return "hidden";
  } catch {
    // Private mode — keep showing.
  }
  if (!notificationApiAvailable()) {
    // iOS Safari in a normal tab: API often missing until the app is on the Home Screen.
    return isIosDevice() ? "ios-install" : "hidden";
  }
  const permission = Notification.permission;
  if (permission === "granted") return "hidden";
  if (permission === "denied") return "denied";
  // API present but iOS only prompts inside an installed PWA.
  if (isIosDevice() && !isStandaloneDisplay()) return "ios-install";
  return "ask";
}

export function NotificationScheduler() {
  const { setToast } = useDuskline();
  const [mode, setMode] = useState<BannerMode>("hidden");
  const [busy, setBusy] = useState(false);
  const tickRef = useRef<number | null>(null);

  useEffect(() => {
    setMode(resolveBannerMode());

    if (!notificationApiAvailable()) return;

    const check = async () => {
      if (Notification.permission !== "granted") return;
      const { date, hour, minute, weekday } = sgtParts();
      const mins = hour * 60 + minute;
      const quietDay = isRestDay(date);

      // Weekends + Singapore public holidays: no evening/morning “key this in” nudges.
      if (!quietDay && mins >= 22 * 60 && mins < 22 * 60 + 20) {
        if (localStorage.getItem(EVENING_KEY) !== date) {
          localStorage.setItem(EVENING_KEY, date);
          new Notification("Duskline · evening check-in", {
            body: "Write tonight’s journals on Start, and ranked gratitude on Gratitude.",
            tag: "duskline-evening",
          });
        }
      }

      if (!quietDay && mins >= 7 * 60 + 15 && mins < 7 * 60 + 35) {
        if (localStorage.getItem(MORNING_KEY) !== date) {
          localStorage.setItem(MORNING_KEY, date);
          const items = await fetchMorningGratitudes();
          const body =
            items.length > 0
              ? `Today’s gratitude queue: ${items
                  .slice(0, 3)
                  .map((i) => `[${i.severity}] ${i.text}`)
                  .join(" · ")}${items.length > 3 ? "…" : ""}`
              : "No active gratitudes this morning — rank one tonight to keep the queue warm.";
          new Notification("Duskline · morning gratitude", {
            body,
            tag: "duskline-morning",
          });
        }
      }

      if (isWeeklySummaryWindow(weekday, mins)) {
        if (localStorage.getItem(WEEKLY_KEY) !== date) {
          localStorage.setItem(WEEKLY_KEY, date);
          const body = await fetchWeeklySummaryBody();
          new Notification("Duskline · Friday week review", {
            body,
            tag: "duskline-weekly",
          });
        }
      }
    };

    void check();
    tickRef.current = window.setInterval(() => void check(), 60_000);
    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current);
    };
  }, []);

  function dismiss() {
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // ignore
    }
    setMode("hidden");
  }

  async function logPermission(result: NotificationPermission) {
    try {
      await fetch("/api/activity", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "ui.notifications",
          summary:
            result === "granted"
              ? "Browser notifications enabled"
              : `Notification permission: ${result}`,
          detail: { permission: result, standalone: isStandaloneDisplay(), ios: isIosDevice() },
        }),
      });
    } catch {
      // Non-blocking breadcrumb.
    }
  }

  async function enable() {
    if (!notificationApiAvailable()) {
      setMode(isIosDevice() ? "ios-install" : "hidden");
      setToast(
        isIosDevice()
          ? "On iPhone, add Duskline to your Home Screen first, then open it and tap Enable."
          : "This browser does not support notifications.",
      );
      return;
    }

    // iOS only shows the permission prompt from an installed Home Screen app.
    if (isIosDevice() && !isStandaloneDisplay()) {
      setMode("ios-install");
      setToast("Add Duskline to your Home Screen, open that icon, then tap Enable.");
      return;
    }

    setBusy(true);
    try {
      const result = await requestNotificationPermission();
      await logPermission(result);
      if (result === "granted") {
        setMode("hidden");
        setToast("Reminders on — keep Duskline open or pinned.");
        return;
      }
      if (result === "denied") {
        setMode("denied");
        setToast("Notifications are blocked for this site. Allow them in browser Settings.");
        return;
      }
      // Still default — prompt may have been dismissed without a choice.
      setToast("Notification prompt closed — tap Enable again if you want reminders.");
      setMode(resolveBannerMode());
    } catch {
      setToast("Could not request notification permission.");
      setMode(resolveBannerMode());
    } finally {
      setBusy(false);
    }
  }

  if (mode === "hidden") return null;

  if (mode === "ios-install") {
    return (
      <div className="notify-banner">
        <p>
          Weekday reminders need the Home Screen app on iPhone: Share → Add to Home Screen, open
          that Duskline icon, then enable notifications.
        </p>
        <div className="notify-banner-actions">
          <button type="button" className="btn-secondary" disabled={busy} onClick={() => void enable()}>
            {busy ? "Working…" : "Enable"}
          </button>
          <button type="button" className="btn-ghost" onClick={dismiss}>
            Not now
          </button>
        </div>
      </div>
    );
  }

  if (mode === "denied") {
    return (
      <div className="notify-banner">
        <p>
          Notifications are blocked for this site. Allow them in your browser settings, then reload
          Duskline.
        </p>
        <div className="notify-banner-actions">
          <button type="button" className="btn-ghost" onClick={dismiss}>
            Dismiss
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="notify-banner">
      <p>
        Weekday reminders: 10:00&nbsp;pm · 7:15&nbsp;am · Fri 5:00&nbsp;pm SGT (quiet on weekends
        &amp; PH). Keep Duskline open or pinned.
      </p>
      <div className="notify-banner-actions">
        <button type="button" className="btn-secondary" disabled={busy} onClick={() => void enable()}>
          {busy ? "Working…" : "Enable"}
        </button>
        <button type="button" className="btn-ghost" onClick={dismiss}>
          Not now
        </button>
      </div>
    </div>
  );
}
