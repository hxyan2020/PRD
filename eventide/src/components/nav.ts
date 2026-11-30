import type { NavIconKey } from "./NavIcon";

export const NAV_ITEMS: { href: string; label: string; icon: NavIconKey }[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/start", label: "Start", icon: "start" },
  { href: "/gratitude", label: "Gratitude", icon: "gratitude" },
  { href: "/cheer-ups", label: "Cheer ups", icon: "cheer" },
  { href: "/worries", label: "Worries", icon: "worry" },
  { href: "/work-time", label: "Work time", icon: "work" },
  { href: "/day-journal", label: "Day journal", icon: "scores" },
  { href: "/finished", label: "Finished", icon: "finished" },
  { href: "/manage", label: "Manage", icon: "manage" },
  { href: "/guide", label: "Guide", icon: "guide" },
];
