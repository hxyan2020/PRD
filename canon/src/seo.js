import { interpolate, languageMeta } from "./i18n.js";
import { SEO, SEO_PAGES } from "./seo-messages.js";
import { CANON_PUBLIC_URL, siteUrl } from "./urls.js";

const META_NAMES = ["description", "keywords", "robots"];
const META_PROPS = [
  "og:title",
  "og:description",
  "og:type",
  "og:url",
  "og:image",
  "og:site_name",
  "og:locale",
  "twitter:card",
  "twitter:title",
  "twitter:description",
  "twitter:image",
];

function seoT(locale, key, params) {
  const table = SEO[locale] || SEO.en;
  const template = table[key] || SEO.en[key] || "";
  return interpolate(template, params);
}

function ensureMeta(doc, { name, property }) {
  const selector = name ? `meta[name="${name}"]` : `meta[property="${property}"]`;
  let node = doc.head.querySelector(selector);
  if (!node) {
    node = doc.createElement("meta");
    if (name) node.setAttribute("name", name);
    if (property) node.setAttribute("property", property);
    doc.head.appendChild(node);
  }
  return node;
}

function setMeta(doc, { name, property, content }) {
  const node = ensureMeta(doc, { name, property });
  node.setAttribute("content", String(content || "").slice(0, 320));
}

function ensureLink(doc, rel) {
  let node = doc.head.querySelector(`link[rel="${rel}"]`);
  if (!node) {
    node = doc.createElement("link");
    node.setAttribute("rel", rel);
    doc.head.appendChild(node);
  }
  return node;
}

function ensureJsonLd(doc) {
  let node = doc.head.querySelector('script[data-canon-seo="jsonld"]');
  if (!node) {
    node = doc.createElement("script");
    node.type = "application/ld+json";
    node.setAttribute("data-canon-seo", "jsonld");
    doc.head.appendChild(node);
  }
  return node;
}

export function trackArtistLabel(track) {
  if (!track) return "";
  const singer = String(track.singer || "").trim();
  const band = String(track.band || "").trim();
  if (singer && singer !== "—") return singer;
  if (band && band !== "—") return band;
  return String(track.composer || "").trim() || "Canon";
}

export function resolveSeoCopy({ locale = "en", page = "home", track = null } = {}) {
  const safePage = SEO_PAGES.includes(page) ? page : "home";
  if (track?.name) {
    const artist = trackArtistLabel(track);
    const genre = track.genre ? String(track.genre) : "";
    const year = track.year ? String(track.year) : "";
    const genrePhrase = genre ? (locale === "en" ? `, ${genre}` : ` · ${genre}`) : "";
    const yearPhrase = year ? (locale === "en" ? ` (${year})` : ` · ${year}`) : "";
    return {
      page: "track",
      title: seoT(locale, "seo.track.title", { name: track.name, artist }),
      description: seoT(locale, "seo.track.description", {
        name: track.name,
        artist,
        genre: genrePhrase,
        year: yearPhrase,
      }),
      keywords: seoT(locale, "seo.track.keywords", {
        name: track.name,
        artist,
        genre: genre || "music",
      }),
    };
  }
  return {
    page: safePage,
    title: seoT(locale, `seo.${safePage}.title`),
    description: seoT(locale, `seo.${safePage}.description`),
    keywords: seoT(locale, `seo.${safePage}.keywords`),
  };
}

export function pageCanonicalUrl(page = "home", trackId = "", location = globalThis.location) {
  const origin = siteUrl(location) || CANON_PUBLIC_URL;
  const base = origin.endsWith("/") ? origin : `${origin}/`;
  if (trackId) return `${base}#t=${encodeURIComponent(trackId)}`;
  if (!page || page === "home") return base;
  return `${base}#${page}`;
}

export function applyPageSeo({
  locale = "en",
  page = "home",
  track = null,
  doc = globalThis.document,
  location = globalThis.location,
} = {}) {
  if (!doc?.documentElement) return null;
  const meta = languageMeta(locale);
  doc.documentElement.lang = locale;
  doc.documentElement.dir = meta.dir;

  const copy = resolveSeoCopy({ locale, page, track });
  const url = pageCanonicalUrl(page, track?.id || "", location);
  const image = `${CANON_PUBLIC_URL.replace(/\/?$/, "/")}logo.png`;

  if (doc.title !== undefined) doc.title = copy.title;

  setMeta(doc, { name: "description", content: copy.description });
  setMeta(doc, { name: "keywords", content: copy.keywords });
  setMeta(doc, { name: "robots", content: "index,follow,max-image-preview:large" });

  setMeta(doc, { property: "og:title", content: copy.title });
  setMeta(doc, { property: "og:description", content: copy.description });
  setMeta(doc, { property: "og:type", content: track?.name ? "music.song" : "website" });
  setMeta(doc, { property: "og:url", content: url });
  setMeta(doc, { property: "og:image", content: image });
  setMeta(doc, { property: "og:site_name", content: "Canon" });
  setMeta(doc, { property: "og:locale", content: String(meta.date || locale).replace("-", "_") });

  setMeta(doc, { name: "twitter:card", content: "summary_large_image" });
  setMeta(doc, { name: "twitter:title", content: copy.title });
  setMeta(doc, { name: "twitter:description", content: copy.description });
  setMeta(doc, { name: "twitter:image", content: image });

  const canonical = ensureLink(doc, "canonical");
  canonical.setAttribute("href", url.split("#")[0] || CANON_PUBLIC_URL);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": track?.name ? "MusicRecording" : "WebSite",
    name: copy.title,
    description: copy.description,
    url,
    image,
    ...(track?.name
      ? {
          byArtist: {
            "@type": "MusicGroup",
            name: trackArtistLabel(track),
          },
        }
      : {
          publisher: { "@type": "Organization", name: "Canon" },
          potentialAction: {
            "@type": "SearchAction",
            target: `${CANON_PUBLIC_URL}#archive`,
            "query-input": "required name=search_term_string",
          },
        }),
  };
  ensureJsonLd(doc).textContent = JSON.stringify(jsonLd);

  return copy;
}

export { META_NAMES, META_PROPS, SEO_PAGES };
