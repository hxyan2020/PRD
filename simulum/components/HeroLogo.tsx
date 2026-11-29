"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type Gaze = "right" | "front" | "left";

/** Cycle: right → front → left → front → … */
const SEQUENCE: Gaze[] = ["right", "front", "left", "front"];
const HOLD_MS = 1200;

/**
 * Brand mark that turns right / front / left.
 * Used on the home hero, and in the site header on non-home pages.
 */
export function HeroLogo({
  className = "",
  variant = "hero",
  priority = false,
}: {
  className?: string;
  /** Header uses a milder yaw so the compact mark stays crisp. */
  variant?: "hero" | "header";
  priority?: boolean;
}) {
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

  const size = variant === "header" ? 36 : 96;

  return (
    <div
      className={`hero-logo-stage hero-logo-stage--${variant} relative shrink-0 ${className}`.trim()}
      aria-hidden
    >
      <div className={`hero-logo-turn hero-logo-turn--${gaze}`} data-gaze={gaze}>
        <Image
          src="/logo-mark.png"
          alt=""
          width={size}
          height={size}
          priority={priority}
          className="hero-logo-frame h-full w-full object-contain"
        />
      </div>
    </div>
  );
}
