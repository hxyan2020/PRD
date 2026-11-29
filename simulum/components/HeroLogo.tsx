"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type Gaze = "right" | "front" | "left";

/** Cycle: right → front → left → front → … */
const SEQUENCE: Gaze[] = ["right", "front", "left", "front"];
const HOLD_MS = 1200;

/**
 * Home-hero brand mark that turns right / front / left.
 * Site header keeps the static `/logo-mark.png` (no animation).
 */
export function HeroLogo({ className = "" }: { className?: string }) {
  const [index, setIndex] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const gaze = reduceMotion ? "front" : SEQUENCE[index % SEQUENCE.length];

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reduceMotion) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % SEQUENCE.length);
    }, HOLD_MS);
    return () => window.clearInterval(id);
  }, [reduceMotion]);

  return (
    <div
      className={`hero-logo-stage relative shrink-0 ${className}`.trim()}
      aria-hidden
    >
      <div className={`hero-logo-turn hero-logo-turn--${gaze}`} data-gaze={gaze}>
        <Image
          src="/logo-mark.png"
          alt=""
          width={96}
          height={96}
          priority
          className="hero-logo-frame h-full w-full object-contain"
        />
      </div>
    </div>
  );
}
