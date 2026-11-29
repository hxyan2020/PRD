"use client";

import {
  createElement,
  useEffect,
  useState,
  type ElementType,
} from "react";

type TypeTextProps = {
  text: string;
  className?: string;
  as?: ElementType;
  /** Delay before typing starts */
  delayMs?: number;
  /** Milliseconds per character */
  charMs?: number;
  /** Keep a blinking caret while typing (and briefly after) */
  caret?: boolean;
};

/**
 * Typewriter entrance for homepage brand name / tagline.
 * Restarts on every open, refresh, or bfcache restore.
 */
export function TypeText({
  text,
  className = "",
  as = "span",
  delayMs = 0,
  charMs = 48,
  caret = true,
}: TypeTextProps) {
  const [playId, setPlayId] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [started, setStarted] = useState(false);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setPlayId((n) => n + 1);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  useEffect(() => {
    setCount(0);
    setStarted(false);
    if (reduceMotion) {
      setCount(Array.from(text).length);
      setStarted(true);
      return;
    }
    const start = window.setTimeout(() => setStarted(true), delayMs);
    return () => window.clearTimeout(start);
  }, [text, delayMs, playId, reduceMotion]);

  useEffect(() => {
    if (!started || reduceMotion) return;
    const chars = Array.from(text);
    if (count >= chars.length) return;
    const id = window.setTimeout(() => setCount((c) => c + 1), charMs);
    return () => window.clearTimeout(id);
  }, [started, count, text, charMs, reduceMotion]);

  const chars = Array.from(text);
  const visible = chars.slice(0, count).join("");
  const typing = started && count < chars.length;
  const showCaret = caret && !reduceMotion && (typing || (started && count === chars.length));

  return createElement(
    as,
    {
      className: `type-text ${className}`.trim(),
      "aria-label": text,
      key: playId,
    },
    <>
      <span aria-hidden>{visible}</span>
      {showCaret ? (
        <span
          className={`type-caret${typing ? " type-caret--blink" : " type-caret--fade"}`}
          aria-hidden
        />
      ) : null}
    </>,
  );
}
