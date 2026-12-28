"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type Gaze = "right" | "front" | "left";

/** Cycle: right → front → left → front → … */
const SEQUENCE: Gaze[] = ["right", "front", "left", "front"];
const HOLD_MS = 1200;

const FACE_SRC: Record<Gaze, string> = {
  right: "/logo-mark-right.png",
  front: "/logo-mark-front.png",
  left: "/logo-mark-left.png",
};

/**
 * Brand mark that turns by swapping right / front / left faces.
 * Used on the home hero, and in the site header on non-home pages.
 */
export function HeroLogo({
  className = "",
  variant = "hero",
  priority = false,
}: {
  className?: string;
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
      className={`hero-logo-stage hero-logo-stage--${variant} relative shrink-0 bg-transparent ${className}`.trim()}
      aria-hidden
      data-gaze={gaze}
    >
      {/* Keep inactive faces mounted for instant swaps, but hide from painting via visibility */}
      {(Object.keys(FACE_SRC) as Gaze[]).map((face) => {
        const active = face === gaze;
        return (
          <Image
            key={face}
            src={FACE_SRC[face]}
            alt=""
            width={size}
            height={size}
            priority={priority && face === "right"}
            unoptimized
            className={`hero-logo-frame absolute inset-0 h-full w-full bg-transparent object-contain transition-opacity duration-300 ${
              active ? "visible opacity-100" : "invisible opacity-0"
            }`}
          />
        );
      })}
    </div>
  );
}
