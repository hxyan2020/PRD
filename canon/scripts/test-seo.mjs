import assert from "node:assert/strict";
import { LANGUAGE_IDS } from "../src/i18n.js";
import { SEO, SEO_PAGES } from "../src/seo-messages.js";
import {
  applyPageSeo,
  pageCanonicalUrl,
  resolveSeoCopy,
  trackArtistLabel,
} from "../src/seo.js";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const enKeys = Object.keys(SEO.en).sort();
for (const locale of LANGUAGE_IDS) {
  assert.deepEqual(Object.keys(SEO[locale]).sort(), enKeys, `${locale} seo keys`);
}

for (const page of SEO_PAGES) {
  assert.ok(SEO.en[`seo.${page}.title`], page);
  assert.ok(SEO.en[`seo.${page}.description`], page);
  assert.ok(SEO.en[`seo.${page}.keywords`], page);
}

const home = resolveSeoCopy({ locale: "en", page: "home" });
assert.match(home.title, /Canon/);
assert.match(home.keywords, /music/i);

const archive = resolveSeoCopy({ locale: "en", page: "archive" });
assert.match(archive.title, /catalog|1000/i);

const track = resolveSeoCopy({
  locale: "en",
  page: "home",
  track: { id: "t1", name: "Yellow", singer: "Coldplay", genre: "alt rock", year: 2000 },
});
assert.match(track.title, /Yellow/);
assert.match(track.title, /Coldplay/);
assert.match(track.description, /alt rock/);
assert.equal(trackArtistLabel({ singer: "—", band: "Coldplay" }), "Coldplay");

assert.equal(pageCanonicalUrl("about", "", { origin: "https://canon-ivory.vercel.app", pathname: "/" }), "https://canon-ivory.vercel.app/#about");
assert.match(pageCanonicalUrl("home", "abc", { origin: "https://canon-ivory.vercel.app", pathname: "/" }), /#t=abc/);

function mockDoc() {
  const nodes = new Map();
  const head = {
    querySelector(sel) {
      return nodes.get(sel) || null;
    },
    appendChild(node) {
      const key = node.getAttribute("name")
        ? `meta[name="${node.getAttribute("name")}"]`
        : node.getAttribute("property")
          ? `meta[property="${node.getAttribute("property")}"]`
          : node.getAttribute("rel")
            ? `link[rel="${node.getAttribute("rel")}"]`
            : node.getAttribute("data-canon-seo")
              ? 'script[data-canon-seo="jsonld"]'
              : `node-${nodes.size}`;
      nodes.set(key, node);
      return node;
    },
  };
  return {
    documentElement: { lang: "en", dir: "ltr" },
    title: "",
    head,
    createElement(tag) {
      const attrs = {};
      return {
        tagName: tag,
        type: "",
        textContent: "",
        setAttribute(k, v) {
          attrs[k] = String(v);
        },
        getAttribute(k) {
          return attrs[k] || null;
        },
      };
    },
  };
}

const doc = mockDoc();
const applied = applyPageSeo({
  locale: "zh",
  page: "about",
  doc,
  location: { origin: "https://canon-ivory.vercel.app", pathname: "/" },
});
assert.equal(doc.documentElement.lang, "zh");
assert.equal(doc.title, applied.title);
assert.match(applied.title, /Canon/);

const root = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(root, "../index.html"), "utf8");
assert.match(html, /og:title/);
assert.match(html, /twitter:card/);
assert.match(html, /application\/ld\+json/);
assert.match(html, /name="keywords"/);

const robots = readFileSync(join(root, "../public/robots.txt"), "utf8");
assert.match(robots, /Sitemap:/);
assert.match(readFileSync(join(root, "../public/sitemap.xml"), "utf8"), /canon-ivory\.vercel\.app/);

console.log("seo tests ok");
