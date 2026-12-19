"use client";

import type { CSSProperties } from "react";

/**
 * Home-only galaxy travel backdrop.
 * Warp streaks + soft nebula, then a shade veil so foreground copy stays readable.
 */

type Star = { x: number; y: number; d: number; s: number };

const WARP_STARS: Star[] = [
  { x: 8, y: 12, d: 0, s: 9 },
  { x: 18, y: 28, d: 1.1, s: 11 },
  { x: 28, y: 8, d: 2.2, s: 8 },
  { x: 38, y: 42, d: 0.5, s: 12 },
  { x: 48, y: 18, d: 2.8, s: 10 },
  { x: 58, y: 55, d: 1.6, s: 13 },
  { x: 68, y: 22, d: 3.6, s: 9 },
  { x: 78, y: 48, d: 1.8, s: 11 },
  { x: 88, y: 14, d: 0.3, s: 10 },
  { x: 12, y: 62, d: 3.2, s: 12 },
  { x: 22, y: 78, d: 1.0, s: 8 },
  { x: 32, y: 68, d: 4.0, s: 14 },
  { x: 42, y: 88, d: 2.5, s: 10 },
  { x: 52, y: 72, d: 0.8, s: 9 },
  { x: 62, y: 84, d: 3.0, s: 11 },
  { x: 72, y: 64, d: 1.4, s: 13 },
  { x: 82, y: 76, d: 3.8, s: 8 },
  { x: 92, y: 58, d: 2.0, s: 12 },
  { x: 6, y: 44, d: 4.5, s: 10 },
  { x: 94, y: 36, d: 0.2, s: 9 },
  { x: 15, y: 50, d: 2.4, s: 11 },
  { x: 45, y: 32, d: 3.4, s: 8 },
  { x: 55, y: 6, d: 1.3, s: 13 },
  { x: 75, y: 38, d: 4.3, s: 10 },
  { x: 25, y: 92, d: 0.7, s: 12 },
  { x: 85, y: 92, d: 2.7, s: 9 },
  { x: 35, y: 24, d: 4.7, s: 11 },
  { x: 65, y: 46, d: 1.5, s: 14 },
  { x: 5, y: 80, d: 2.6, s: 10 },
  { x: 95, y: 70, d: 4.0, s: 8 },
  { x: 40, y: 58, d: 0.4, s: 12 },
  { x: 70, y: 10, d: 3.2, s: 9 },
  { x: 10, y: 35, d: 1.9, s: 11 },
  { x: 90, y: 25, d: 2.3, s: 10 },
  { x: 50, y: 95, d: 3.7, s: 13 },
  { x: 20, y: 15, d: 0.9, s: 8 },
];

const VX = 58;
const VY = 42;

function streakStyle(star: Star): CSSProperties {
  const angle = (Math.atan2(star.y - VY, star.x - VX) * 180) / Math.PI + 90;
  return {
    "--gx": `${star.x}%`,
    "--gy": `${star.y}%`,
    "--gd": `${star.d}s`,
    "--gs": `${star.s}s`,
    "--ga": `${angle}deg`,
  } as CSSProperties;
}

export function GalaxyTravelBackdrop() {
  return (
    <div
      className="galaxy-travel pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden
    >
      <div className="galaxy-travel__space" />
      <div className="galaxy-travel__nebula galaxy-travel__nebula--a" />
      <div className="galaxy-travel__nebula galaxy-travel__nebula--b" />
      <div className="galaxy-travel__nebula galaxy-travel__nebula--c" />
      <div className="galaxy-travel__core" />
      <div className="galaxy-travel__dust" />
      <div className="galaxy-travel__warp">
        {WARP_STARS.map((star, i) => (
          <span key={i} className="galaxy-travel__streak" style={streakStyle(star)} />
        ))}
      </div>
      {/* Shade veil — keeps brand/body text readable over the motion */}
      <div className="galaxy-travel__shade" />
    </div>
  );
}
