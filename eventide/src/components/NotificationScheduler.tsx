"use client";

import { useEffect, useRef, useState } from "react";

const EVENING_KEY = "eventide:last-evening-notify";
const MORNING_KEY = "eventide:last-morning-notify";

function sgtParts(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Singapore",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    hour: Number(get("hour")),
    minute: Number(get("minute")),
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
      const { date, hour, minute } = sgtParts();
      const mins = hour * 60 + minute;

      if (mins >= 22 * 60 && mins < 22 * 60 + 20) {
        if (localStorage.getItem(EVENING_KEY) !== date) {
          localStorage.setItem(EVENING_KEY, date);
          new Notification("Eventide · evening check-in", {
            body: "Write one work finish, one finance step, and one ranked gratitude for tonight.",
            tag: "eventide-evening",
          });
        }
      }

      if (mins >= 7 * 60 + 15 && mins < 7 * 60 + 35) {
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
  }

  if (permission === "unsupported" || permission === "granted") {
    return null;
  }

  return (
    <div className="notify-banner">
      <p>
        Enable notifications for 10:00&nbsp;pm SGT evening prompts and 7:15&nbsp;am gratitude
        (P0–P4 morning windows). Keep Eventide open or pinned for reminders to fire.
      </p>
      <button type="button" className="btn-secondary" onClick={() => void enable()}>
        Enable reminders
      </button>
    </div>
  );
}
