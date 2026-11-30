"use client";

import { useMemo, useState } from "react";
import { extractImagesFromHtml, sanitizeHtml } from "@/lib/rich-text";
import { ImageLightbox } from "./eventide-ui";

export function RichText({
  html,
  className = "",
  as: Tag = "div",
  /** Pull images into a single equal-height horizontal row (card snippets). */
  imageRow = false,
}: {
  html: string;
  className?: string;
  as?: "div" | "p" | "span";
  imageRow?: boolean;
}) {
  const safe = sanitizeHtml(html || "");
  const { bodyHtml, images } = useMemo(() => {
    if (!imageRow) return { bodyHtml: safe, images: [] as { src: string; alt: string }[] };
    const split = extractImagesFromHtml(safe);
    return { bodyHtml: split.html, images: split.images };
  }, [safe, imageRow]);

  const [open, setOpen] = useState<{ src: string; alt: string } | null>(null);
  const showBody = !isEffectivelyEmptyHtml(bodyHtml);

  return (
    <>
      {showBody ? (
        <Tag
          className={`rich-text ${className}`.trim()}
          dangerouslySetInnerHTML={{ __html: bodyHtml }}
        />
      ) : null}
      {images.length > 0 ? (
        <ul className="rich-text-image-row" aria-label="Images">
          {images.map((img, index) => (
            <li key={`${img.src.slice(0, 48)}-${index}`}>
              <button
                type="button"
                className="attachment-thumb-btn"
                aria-label={img.alt ? `Expand ${img.alt}` : "Expand image"}
                onClick={() => setOpen(img)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.src} alt="" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {open ? (
        <ImageLightbox src={open.src} alt={open.alt} onClose={() => setOpen(null)} />
      ) : null}
    </>
  );
}

function isEffectivelyEmptyHtml(html: string): boolean {
  if (!html) return true;
  return html.replace(/<br\s*\/?>/gi, "").replace(/&nbsp;/gi, " ").replace(/<[^>]+>/g, "").trim() === "";
}
