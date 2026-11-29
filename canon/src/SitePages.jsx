import { useEffect, useId, useRef, useState } from "react";
import { LanguageSwitcher, useI18n } from "./I18n.jsx";
import { ABOUT_SECTIONS, TERMS_SECTIONS } from "./pages.js";

const MENU_LINKS = [
  ["", "listenNav", "listen"],
  ["prefs", "prefsNav", "prefs"],
  ["archive", "archiveNav", "archive"],
  ["collections", "collections", "collections"],
  ["log", "recommendLog", "log"],
  ["profile", "profileNav", "profile"],
];

const FOOTER_LINKS = [
  ["about", "aboutNav"],
  ["terms", "termsNav"],
];

const MENU_ICON_PATHS = {
  listen: "M9 18V6l12-2v12 M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  prefs: "M4 7h10 M18 7h2 M14 5v4 M4 17h6 M14 17h6 M10 15v4 M4 12h4 M12 12h8 M8 10v4",
  archive: "M4 6h16 M4 12h16 M4 18h10",
  collections: "M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z",
  log: "M12 7v5l3 2 M12 22a10 10 0 1 0-10-10 10 10 0 0 0 10 10z",
  profile: "M20 21a8 8 0 0 0-16 0 M12 13a4 4 0 1 0-4-4 4 4 0 0 0 4 4z",
};

function MenuIcon({ name }) {
  const d = MENU_ICON_PATHS[name];
  if (!d) return null;
  return (
    <svg className="menu-nav-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        d={d}
      />
    </svg>
  );
}

export function SiteMenu({ page, archiveCount = 1000 }) {
  const { locale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const navId = useId();

  useEffect(() => {
    const onHash = () => setOpen(false);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className={`menu-bar ${open ? "is-open" : ""}`} ref={rootRef}>
      <div className="menu-tools">
        <LanguageSwitcher compact />
        <button
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls={navId}
          aria-label={open ? t("menuClose") : t("menuOpen")}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="menu-toggle-bars" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>
      </div>
      <nav id={navId} className="menu-nav" aria-label={t("menu")}>
        {MENU_LINKS.map(([hash, key, icon]) => {
          const active = hash ? page === hash : page === "home";
          const label =
            key === "archiveNav"
              ? t("archiveNav", { n: Number(archiveCount).toLocaleString(locale === "ar" ? "ar" : undefined) })
              : t(key);
          return (
            <a key={key} href={hash ? `#${hash}` : "#"} className={active ? "is-on" : ""}>
              <MenuIcon name={icon} />
              <span>{label}</span>
            </a>
          );
        })}
      </nav>
    </div>
  );
}

export function SiteFooter({ page }) {
  const { t } = useI18n();
  return (
    <nav className="site-footer" aria-label={t("siteNav")}>
      {FOOTER_LINKS.map(([hash, key]) => (
        <a key={key} href={`#${hash}`} className={page === hash ? "is-on" : ""}>
          {t(key)}
        </a>
      ))}
    </nav>
  );
}

export function SiteDoc({ page }) {
  const { t } = useI18n();
  const isAbout = page === "about";
  const sections = isAbout ? ABOUT_SECTIONS : TERMS_SECTIONS;
  return (
    <article className="site-doc" aria-label={isAbout ? t("aboutTitle") : t("termsTitle")}>
      <p className="eyebrow">{isAbout ? t("aboutEyebrow") : t("termsEyebrow")}</p>
      <h2>{isAbout ? t("aboutTitle") : t("termsTitle")}</h2>
      <p className="site-doc-lead">{isAbout ? t("aboutLead") : t("termsUpdated")}</p>
      {sections.map(([titleKey, bodyKey]) => (
        <section key={titleKey}>
          <h3>{t(titleKey)}</h3>
          <p>{t(bodyKey)}</p>
        </section>
      ))}
    </article>
  );
}
