"use client";

import { useEffect, useRef, useState } from "react";
import { isRestDay } from "@/lib/sg-calendar";
import { isWeeklySummaryWindow } from "@/lib/weekly";

const EVENING_KEY = "eventide:last-evening-notify";
const MORNING_KEY = "eventide:last-morning-notify";
const WEEKLY_KEY = "eventide:last-weekly-notify";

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

async function fetchMorningGratitudes(): Promise<{ text: string; severity: string }[]> {
  try {
    const res = await fetch("/api/journal?morningGratitude=1", { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.entries ?? [])
      .map((e: { gratitude_text: string; gratitude_severity: string }) => ({
        text: e.gratitude_text,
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
    if (!res.ok) return "Could not load this week’s Eventide summary.";
    const data = await res.json();
    return (
      data.notificationBody ||
      `${data.completedCount ?? 0} tasks completed. ${(data.gratitudes ?? []).length} gratitude entries.`
    );
  } catch {
    return "Could not load this week’s Eventide summary.";
  }
}

export function NotificationScheduler() {
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">("default");
  const tickRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setPermission("unsupported");
      return;
    }
    setPermission(Notification.permission);

    const check = async () => {
      if (Notification.permission !== "granted") return;
      const { date, hour, minute, weekday } = sgtParts();
      const mins = hour * 60 + minute;
      const quietDay = isRestDay(date);

      // Weekends + Singapore public holidays: no evening/morning “key this in” nudges.
      if (!quietDay && mins >= 22 * 60 && mins < 22 * 60 + 20) {
        if (localStorage.getItem(EVENING_KEY) !== date) {
          localStorage.setItem(EVENING_KEY, date);
          new Notification("Eventide · evening check-in", {
            body: "Write tonight’s intentions and one ranked gratitude.",
            tag: "eventide-evening",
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
          new Notification("Eventide · morning gratitude", {
            body,
            tag: "eventide-morning",
          });
        }
      }

      if (isWeeklySummaryWindow(weekday, mins)) {
        if (localStorage.getItem(WEEKLY_KEY) !== date) {
          localStorage.setItem(WEEKLY_KEY, date);
          const body = await fetchWeeklySummaryBody();
          new Notification("Eventide · Friday week review", {
            body,
            tag: "eventide-weekly",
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

  async function enable() {
    if (!("Notification" in window)) return;
    const result = await Notification.requestPermission();
    setPermission(result);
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
          detail: { permission: result },
        }),
      });
    } catch {
      // Non-blocking breadcrumb.
    }
  }

  if (permission === "unsupported" || permission === "granted") {
    return null;
  }

  return (
    <div className="notify-banner">
      <p>
        Enable notifications for weekday 10:00&nbsp;pm SGT evening prompts, 7:15&nbsp;am gratitude,
        and Friday 5:00&nbsp;pm SGT week review. Weekends and Singapore public holidays stay quiet.
        Keep Eventide open or pinned for reminders to fire.
      </p>
      <button type="button" className="btn-secondary" onClick={() => void enable()}>
        Enable reminders
      </button>
    </div>
  );
}
