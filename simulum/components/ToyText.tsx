"use client";

import {
  createElement,
  useEffect,
  useMemo,
  useState,
  type ElementType,
} from "react";

type ToyTextProps = {
  text: string;
  className?: string;
  /** Wrapper element — defaults to span */
  as?: ElementType;
  /** Delay before the first character starts */
  delayMs?: number;
  /** Stagger between characters */
  staggerMs?: number;
  /** Stronger bounce for the headline; milder for the tagline */
  tone?: "title" | "tag";
};

/**
 * Playful per-character entrance. Remounts / restarts whenever the home
 * page is opened or refreshed (including bfcache restores).
 */
export function ToyText({
  text,
  className = "",
  as = "span",
  delayMs = 0,
  staggerMs = 32,
  tone = "title",
}: ToyTextProps) {
  const [playId, setPlayId] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    // Replay when returning via back-forward cache
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setPlayId((n) => n + 1);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  const chars = useMemo(() => Array.from(text), [text]);

  if (reduceMotion) {
    return createElement(as, { className: className || undefined }, text);
  }

  return createElement(
    as,
    {
      className: `toy-text toy-text--${tone} ${className}`.trim(),
      "aria-label": text,
      key: playId,
    },
    chars.map((ch, index) => (
      <span
        key={`${playId}-${index}-${ch}`}
        className="toy-char"
        style={{
          animationDelay: `${delayMs + index * staggerMs}ms`,
          ["--toy-tilt" as string]: index % 2 === 0 ? "-1" : "1",
        }}
        aria-hidden
      >
        {ch === " " ? "\u00A0" : ch}
      </span>
    )),
  );
}
