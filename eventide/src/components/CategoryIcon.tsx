import type { CategoryIconKey } from "@/lib/category-icons";
import { resolveCategoryIcon } from "@/lib/category-icons";

type Props = {
  icon?: string | null;
  slug?: string;
  className?: string;
  title?: string;
};

function pathFor(key: CategoryIconKey) {
  switch (key) {
    case "compass":
      return (
        <>
          <circle cx="12" cy="12" r="9" />
          <polygon points="16.2,7.8 14.1,14.1 7.8,16.2 9.9,9.9" />
        </>
      );
    case "book":
      return (
        <>
          <path d="M12 6c-1.8-1.2-4.2-1.8-7-1.5v13.2c2.8-.3 5.2.3 7 1.5" />
          <path d="M12 6c1.8-1.2 4.2-1.8 7-1.5v13.2c-2.8-.3-5.2.3-7 1.5" />
          <path d="M12 6v13.2" />
        </>
      );
    case "heart":
      return (
        <path d="M12 20s-7-4.4-7-9.2A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2.8C19 15.6 12 20 12 20Z" />
      );
    case "leaf":
      return (
        <>
          <path d="M5 19C5 11 11 5 19 5c0 8-6 14-14 14Z" />
          <path d="M5 19c4-4 7-8 9-12" />
        </>
      );
    case "spark":
      return (
        <path d="M12 3l1.6 5.4L19 10l-5.4 1.6L12 17l-1.6-5.4L5 10l5.4-1.6Z" />
      );
    case "star":
      return (
        <path d="M12 3.5l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 16l-4.8 2.4.9-5.4L4.2 9.2l5.4-.8Z" />
      );
    case "home":
      return (
        <>
          <path d="M4 11.5 12 4l8 7.5" />
          <path d="M6.5 10.5V20h11V10.5" />
        </>
      );
    case "people":
      return (
        <>
          <circle cx="9" cy="8" r="2.5" />
          <circle cx="16" cy="9" r="2" />
          <path d="M4 18c.4-2.8 2.6-4.5 5-4.5s4.6 1.7 5 4.5" />
          <path d="M13.5 18c.3-1.8 1.6-3 3.5-3s3.1 1.1 3.5 3" />
        </>
      );
    case "sun":
      return (
        <>
          <circle cx="12" cy="12" r="3.5" />
          <path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6" />
        </>
      );
    case "moon":
      return <path d="M16.5 14.2A6.5 6.5 0 0 1 9.8 7.5 6.6 6.6 0 1 0 16.5 14.2Z" />;
    case "flag":
      return (
        <>
          <path d="M6 4v16" />
          <path d="M6 5h10l-2.2 3.2L16 11.5H6" />
        </>
      );
    case "tag":
    default:
      return (
        <>
          <path d="M3.5 12.5 12 4h7v7l-8.5 8.5a2 2 0 0 1-2.8 0L3.5 15.3a2 2 0 0 1 0-2.8Z" />
          <circle cx="16.2" cy="7.8" r="1.1" />
        </>
      );
  }
}

export function CategoryIcon({ icon, slug = "", className = "", title }: Props) {
  const key = resolveCategoryIcon(slug, icon);
  return (
    <svg
      className={`category-icon ${className}`.trim()}
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      aria-label={title}
    >
      {pathFor(key)}
    </svg>
  );
}
