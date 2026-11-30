"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

const FEATURES = [
  {
    title: "Start",
    text: "Write tonight’s journals across life categories. Postpone what slips, then pull tomorrow’s must from backlog.",
  },
  {
    title: "Gratitude",
    text: "Rank what you’re thankful for. Each morning, the queue warms by how long each note is meant to last.",
  },
  {
    title: "Cheer & worry",
    text: "Keep what lifts you. Name worries, then split what’s in your hands from what isn’t.",
  },
  {
    title: "Score & work",
    text: "Watch today’s score rise with finished journals. Track work time without losing the evening.",
  },
] as const;

export function LandingPage() {
  const landingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = landingRef.current;
    if (!root) return;
    const items = root.querySelectorAll<HTMLElement>("[data-landing-reveal]");
    if (!items.length) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      items.forEach((el) => el.classList.add("is-in"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.18 },
    );

    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="landing" ref={landingRef}>
      <section className="landing-hero" aria-label="Welcome">
        <p className="landing-brand">Duskline</p>
        <h2 className="landing-title">Close the day bright.</h2>
        <p className="landing-lede">
          An evening ritual timed to Singapore — journals, gratitude, and a lighter tomorrow.
        </p>
        <div className="cta-row landing-hero-cta">
          <a className="btn-secondary" href="#landing-features">
            See what it does
          </a>
        </div>
      </section>

      <section
        id="landing-features"
        className="landing-features"
        aria-label="What Duskline can do"
      >
        <p className="landing-features-kicker" data-landing-reveal>
          What it can do
        </p>
        <ol className="landing-feature-list">
          {FEATURES.map((feature, index) => (
            <li
              key={feature.title}
              className="landing-feature"
              data-landing-reveal
              style={{ ["--landing-delay" as string]: `${0.06 + index * 0.06}s` }}
            >
              <span className="landing-feature-index" aria-hidden>
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="landing-feature-copy">
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="landing-join" data-landing-reveal aria-label="Sign in">
        <h3 className="landing-join-title">Ready when you are</h3>
        <p className="landing-join-lede">
          Sign in to keep your ritual private — email and password, or through Cursor.
        </p>
        <div className="cta-row landing-join-cta">
          <Link className="btn-primary" href="/signin">
            Sign in
          </Link>
        </div>
      </section>
    </div>
  );
}
