"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useI18n } from "@/lib/i18n/context";

type Phase = "idle" | "loading" | "finishing";

function sameDocumentUrl(href: string): boolean {
  try {
    const url = new URL(href, window.location.href);
    return (
      url.origin === window.location.origin &&
      url.pathname === window.location.pathname &&
      url.search === window.location.search
    );
  } catch {
    return true;
  }
}

function isModifiedClick(event: MouseEvent): boolean {
  return (
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  );
}

function NavigationProgressInner() {
  const { t } = useI18n();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams?.toString() ?? ""}`;

  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const routeKeyRef = useRef(routeKey);
  const trickleRef = useRef<number | null>(null);
  const hideRef = useRef<number | null>(null);
  const bootRef = useRef(true);

  const clearTimers = () => {
    if (trickleRef.current != null) {
      window.clearInterval(trickleRef.current);
      trickleRef.current = null;
    }
    if (hideRef.current != null) {
      window.clearTimeout(hideRef.current);
      hideRef.current = null;
    }
  };

  const start = () => {
    clearTimers();
    setVisible(true);
    setPhase("loading");
    setProgress((p) => (p > 0 && p < 90 ? p : 12));
    trickleRef.current = window.setInterval(() => {
      setProgress((current) => {
        if (current >= 92) return current;
        const remaining = 92 - current;
        const step = Math.max(0.6, remaining * 0.08);
        return Math.min(92, current + step);
      });
    }, 180);
  };

  const finish = () => {
    clearTimers();
    setPhase("finishing");
    setProgress(100);
    hideRef.current = window.setTimeout(() => {
      setVisible(false);
      setPhase("idle");
      setProgress(0);
    }, 320);
  };

  useEffect(() => {
    if (bootRef.current) {
      bootRef.current = false;
      routeKeyRef.current = routeKey;
      // First paint / hard load — brief status sweep so loaders feel live.
      if (document.readyState !== "complete") {
        start();
        const onReady = () => finish();
        window.addEventListener("load", onReady, { once: true });
        return () => {
          window.removeEventListener("load", onReady);
          clearTimers();
        };
      }
      return;
    }

    if (routeKeyRef.current !== routeKey) {
      routeKeyRef.current = routeKey;
      finish();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- start/finish are stable enough for route commits
  }, [routeKey]);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (isModifiedClick(event)) return;
      const target = event.target as Element | null;
      const anchor = target?.closest?.("a");
      if (!anchor) return;
      if (anchor.hasAttribute("download")) return;
      if (anchor.getAttribute("target") === "_blank") return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }
      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (sameDocumentUrl(url.href)) return;
      start();
    };

    const onPopState = () => start();

    document.addEventListener("click", onPointerDown, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("click", onPointerDown, true);
      window.removeEventListener("popstate", onPopState);
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!visible && phase === "idle") return null;

  const label =
    phase === "finishing" ? t("nav.ready") : t("nav.loading");

  return (
    <div
      className="nav-progress"
      role="status"
      aria-live="polite"
      aria-busy={phase === "loading"}
      data-phase={phase}
    >
      <div className="nav-progress__track" aria-hidden>
        <div
          className="nav-progress__bar"
          style={{ transform: `scaleX(${Math.max(progress, 0) / 100})` }}
        />
        <div className="nav-progress__scan" />
      </div>
      <p className="nav-progress__status">
        <span className="nav-progress__pulse" aria-hidden />
        {label}
        <span className="nav-progress__pct tabular-nums">
          {Math.round(progress)}%
        </span>
      </p>
    </div>
  );
}

export function NavigationProgress() {
  return (
    <Suspense fallback={null}>
      <NavigationProgressInner />
    </Suspense>
  );
}
