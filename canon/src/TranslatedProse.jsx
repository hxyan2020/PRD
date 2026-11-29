import { useEffect, useState } from "react";
import { useI18n } from "./I18n.jsx";
import { lyricsNeedTranslation, translateProse } from "./lyrics-translate.js";

/**
 * Show catalog prose (anecdote / why-shortlisted) in the active UI locale.
 * Falls back to the original English while translating or if the API fails.
 */
export default function TranslatedProse({ text, as: Tag = "p", className = "" }) {
  const { locale } = useI18n();
  const original = String(text || "").trim();
  const needsTranslation = Boolean(original) && lyricsNeedTranslation(original, locale);
  const [display, setDisplay] = useState(original);
  const [pending, setPending] = useState(needsTranslation);

  useEffect(() => {
    if (!original) {
      setDisplay("");
      setPending(false);
      return undefined;
    }
    if (!lyricsNeedTranslation(original, locale)) {
      setDisplay(original);
      setPending(false);
      return undefined;
    }
    let cancelled = false;
    setDisplay(original);
    setPending(true);
    translateProse(original, locale)
      .then((result) => {
        if (cancelled) return;
        const next = String(result?.translated || "").trim();
        if (next) setDisplay(next);
        setPending(false);
      })
      .catch(() => {
        if (!cancelled) {
          setDisplay(original);
          setPending(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [original, locale]);

  if (!original) return null;
  const classes = [className, pending ? "is-translating" : ""].filter(Boolean).join(" ");
  return <Tag className={classes}>{display}</Tag>;
}
