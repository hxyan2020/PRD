export type NavIconKey =
  | "home"
  | "start"
  | "gratitude"
  | "cheer"
  | "worry"
  | "work"
  | "scores"
  | "finished"
  | "settings"
  | "guide";

type Props = {
  icon: NavIconKey;
  className?: string;
};

function paths(icon: NavIconKey) {
  switch (icon) {
    case "home":
      return (
        <>
          <path d="M4 11.5 12 4l8 7.5" />
          <path d="M6.5 10.5V20h11V10.5" />
        </>
      );
    case "start":
      return (
        <>
          <circle cx="12" cy="14" r="3.2" />
          <path d="M12 4v3.2M6.2 7.4l2 2.2M17.8 7.4l-2 2.2" />
          <path d="M4.8 14h2.2M17 14h2.2" />
        </>
      );
    case "gratitude":
      return (
        <path d="M12 20s-7-4.4-7-9.2A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2.8C19 15.6 12 20 12 20Z" />
      );
    case "cheer":
      return (
        <>
          <circle cx="12" cy="12" r="8" />
          <path d="M8.4 14.2c1.1 1.4 2.5 2.1 3.6 2.1s2.5-.7 3.6-2.1" />
          <path d="M9 10.2h.01M15 10.2h.01" />
        </>
      );
    case "worry":
      return (
        <>
          <path d="M7.5 17.5h10.2a3.3 3.3 0 0 0 .4-6.6 4.6 4.6 0 0 0-8.7-1.4A3.6 3.6 0 0 0 7.5 17.5Z" />
          <path d="M10.2 14.2h.01M13.8 14.2h.01" />
          <path d="M10.6 16.2c.7.7 1.5 1 2.1 1s1.4-.3 2.1-1" />
        </>
      );
    case "work":
      return (
        <>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v4.4l2.8 1.7" />
        </>
      );
    case "scores":
      return (
        <>
          <path d="M5 18V11.5M10 18V8M15 18v-5.5M20 18V6.5" />
          <path d="M4 18h17" />
        </>
      );
    case "finished":
      return (
        <>
          <circle cx="12" cy="12" r="8" />
          <path d="M8.2 12.2 10.8 14.8 15.8 9.4" />
        </>
      );
    case "settings":
      return (
        <>
          <circle cx="12" cy="12" r="3.2" />
          <path d="M12 3.4v2.1M12 18.5v2.1M4.9 6.4l1.5 1.5M17.6 16.1l1.5 1.5M3.4 12h2.1M18.5 12h2.1M4.9 17.6l1.5-1.5M17.6 7.9l1.5-1.5" />
        </>
      );
    case "guide":
      return (
        <>
          <path d="M12 6c-1.8-1.2-4.2-1.8-7-1.5v13.2c2.8-.3 5.2.3 7 1.5" />
          <path d="M12 6c1.8-1.2 4.2-1.8 7-1.5v13.2c-2.8-.3-5.2.3-7 1.5" />
          <path d="M12 6v13.2" />
        </>
      );
  }
}

export function NavIcon({ icon, className = "" }: Props) {
  return (
    <svg
      className={`nav-icon ${className}`.trim()}
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths(icon)}
    </svg>
  );
}
