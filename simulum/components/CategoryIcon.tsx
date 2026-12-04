import React, { Fragment, type ReactNode } from "react";

const PATHS: Record<string, ReactNode> = {
  "physics-cosmology": (
    <Fragment>
      <circle cx="12" cy="12" r="3.2" />
      <ellipse cx="12" cy="12" rx="9" ry="4.2" transform="rotate(-24 12 12)" />
      <ellipse cx="12" cy="12" rx="9" ry="4.2" transform="rotate(48 12 12)" />
      <circle cx="19.2" cy="9.2" r="1.1" fill="currentColor" stroke="none" />
    </Fragment>
  ),
  "computation-information": (
    <Fragment>
      <rect x="5" y="5" width="14" height="14" rx="1.5" />
      <path d="M9 5V3M12 5V3M15 5V3M9 21v-2M12 21v-2M15 21v-2M5 9H3M5 12H3M5 15H3M21 9h-2M21 12h-2M21 15h-2" />
      <path d="M9 9h2v2H9zm4 0h2v2h-2zm-4 4h2v2H9zm4 0h2v2h-2z" />
    </Fragment>
  ),
  "philosophy-metaphysics": (
    <Fragment>
      <path d="M12 3.5 20 19.5H4z" />
      <path d="M12 8.5 16.8 17.5H7.2z" />
      <circle cx="12" cy="14.2" r="1.2" fill="currentColor" stroke="none" />
    </Fragment>
  ),
  "consciousness-mind": (
    <Fragment>
      <path d="M3.5 12s3.2-5.5 8.5-5.5S20.5 12 20.5 12 17.3 17.5 12 17.5 3.5 12 3.5 12z" />
      <circle cx="12" cy="12" r="2.6" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </Fragment>
  ),
  "mathematical-structure": (
    <Fragment>
      <path d="M5 5h14v14H5z" />
      <path d="M5 10h14M5 15h14M10 5v14M15 5v14" />
      <circle cx="10" cy="10" r="1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="15" r="1" fill="currentColor" stroke="none" />
    </Fragment>
  ),
  "anomalies-glitches": (
    <Fragment>
      <path d="M4 7h7M13 7h7M4 12h4M10 12h4M16 12h4M4 17h9M15 17h5" />
      <path d="M8 4l2 16M15 3l-1.5 18" />
    </Fragment>
  ),
  "thought-experiments": (
    <Fragment>
      <circle cx="12" cy="5.5" r="2" />
      <path d="M12 7.5v4.5M8 18l4-6 4 6" />
      <circle cx="8" cy="18.5" r="1.6" />
      <circle cx="16" cy="18.5" r="1.6" />
    </Fragment>
  ),
  "cultural-historical": (
    <Fragment>
      <path d="M6 20h12M8 20V9h8v11M7 9h10M9 6.5 12 4l3 2.5" />
      <path d="M10 12h4M10 15h4" />
    </Fragment>
  ),
  "experimental-claims": (
    <Fragment>
      <path d="M9 3h6M10 3v6.5L6.5 18.5A2.2 2.2 0 0 0 8.5 21.5h7a2.2 2.2 0 0 0 2-3L14 9.5V3" />
      <path d="M8.5 15h7" />
    </Fragment>
  ),
  "public-discourse": (
    <Fragment>
      <path d="M8 9.5h5.5a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5H10l-3 2.5V15.5H8a1.5 1.5 0 0 1-1.5-1.5v-3A1.5 1.5 0 0 1 8 9.5z" />
      <path d="M17 8.5a4.5 4.5 0 0 1 0 7M19.5 6a7.5 7.5 0 0 1 0 12" />
    </Fragment>
  ),
};

const FALLBACK = (
  <Fragment>
    <rect x="5" y="5" width="14" height="14" rx="1.5" />
    <path d="M9 12h6M12 9v6" />
  </Fragment>
);

export function CategoryIcon({
  slug,
  className = "h-5 w-5",
  title,
}: {
  slug: string;
  className?: string;
  title?: string;
}) {
  const paths = PATHS[slug] ?? FALLBACK;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      strokeLinejoin="miter"
      className={className}
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
    >
      {title ? <title>{title}</title> : null}
      {paths}
    </svg>
  );
}

export function hasCategoryIcon(slug: string): boolean {
  return Object.prototype.hasOwnProperty.call(PATHS, slug);
}

export const CATEGORY_ICON_SLUGS = Object.keys(PATHS);
