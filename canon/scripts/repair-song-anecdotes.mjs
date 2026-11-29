#!/usr/bin/env node
/**
 * Replace catalog song anecdotes that are title definitions or wrong Wikipedia
 * entities with real song-page extracts (or a credited fallback).
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  fallbackSongAnecdote,
  isSongAnecdote,
  pickAnecdote,
  searchName,
  splitCredits,
} from "../src/portraits.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CATALOG_PATH = path.join(ROOT, "public", "catalog.json");
const UA = "CanonMusicArchive/1.0 (https://github.com/hxyan2020/PRD; educational catalog)";

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function wikiSummary(title) {
  if (!title) return null;
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, "_"))}`;
  const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
  if (!res.ok) return null;
  const data = await res.json();
  if (data?.type === "disambiguation" || !data?.extract) return null;
  return data;
}

async function openSearch(query) {
  const url = new URL("https://en.wikipedia.org/w/api.php");
  url.searchParams.set("action", "opensearch");
  url.searchParams.set("search", query);
  url.searchParams.set("limit", "8");
  url.searchParams.set("namespace", "0");
  url.searchParams.set("format", "json");
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data?.[1]) ? data[1] : [];
}

function looksWrongSong(track, summary) {
  if (!summary?.extract) return true;
  const blob = `${summary.title || ""} ${summary.description || ""} ${summary.extract}`.toLowerCase();
  if (/disambiguation|topics referred to by the same term|given name|family name/.test(blob)) return true;
  if (
    /\b(color between|wavelength|planet from the sun|mass wasting|flowering plants|winged insects|public holidays|italian dish|mineral form|fundamental interaction|sitcom|rhythm game|english rock band formed|professional footballer|republic of poland)\b/.test(
      blob
    )
  ) {
    return true;
  }
  if (!/\b(song|single|track|ballad|recording|album|show tune|mixtape)\b/.test(blob)) return true;
  const artist = (splitCredits(track.singer)[0] || splitCredits(track.band)[0] || "").toLowerCase();
  const artistToken = searchName(artist)
    .split(/\s+/)
    .filter((word) => word.length > 2 && word !== "the")[0];
  if (artistToken && !blob.includes(artistToken) && artist.length > 2) return true;
  return false;
}

async function resolveSongPage(track) {
  const artist = splitCredits(track.singer)[0] || splitCredits(track.band)[0] || "";
  const cleanName = String(track.name || "").replace(/\s*\(song\)\s*$/i, "").trim();
  const artistSearch = searchName(artist) || artist;
  const exact = [
    artistSearch ? `${cleanName} (${artistSearch} song)` : "",
    artistSearch ? `${cleanName} (${artistSearch} single)` : "",
    `${cleanName} (song)`,
    `${cleanName} (single)`,
    cleanName,
  ].filter(Boolean);
  for (const title of exact) {
    const summary = await wikiSummary(title);
    if (summary && !looksWrongSong(track, summary) && isSongAnecdote(track, pickAnecdote(summary.extract, ""))) {
      return summary;
    }
    await sleep(40);
  }
  const query = artistSearch ? `"${cleanName}" ${artistSearch} song` : `"${cleanName}" song`;
  const titles = await openSearch(query);
  for (const title of titles) {
    if (/disambiguation/i.test(title)) continue;
    const summary = await wikiSummary(title);
    if (summary && !looksWrongSong(track, summary) && isSongAnecdote(track, pickAnecdote(summary.extract, ""))) {
      return summary;
    }
    await sleep(40);
  }
  return null;
}

async function main() {
  const catalog = JSON.parse(await fs.readFile(CATALOG_PATH, "utf8"));
  const bad = catalog.tracks.filter((track) => !isSongAnecdote(track, track.anecdote));
  console.log(`repairing ${bad.length} / ${catalog.tracks.length} song anecdotes`);

  let wikiHits = 0;
  let fallbacks = 0;
  for (let i = 0; i < bad.length; i += 1) {
    const track = bad[i];
    const summary = await resolveSongPage(track);
    let anecdote = summary ? pickAnecdote(summary.extract, "") : "";
    if (!isSongAnecdote(track, anecdote)) {
      anecdote = fallbackSongAnecdote(track);
      fallbacks += 1;
    } else {
      wikiHits += 1;
    }
    track.anecdote = anecdote;
    if ((i + 1) % 10 === 0 || i === bad.length - 1) {
      console.log(`  ${i + 1}/${bad.length}  wiki=${wikiHits} fallback=${fallbacks}  last=${track.name}`);
    }
    await sleep(80);
  }

  const stillBad = catalog.tracks.filter((track) => !isSongAnecdote(track, track.anecdote));
  // Fallbacks always pass artist+song cues via fallbackSongAnecdote wording.
  await fs.writeFile(CATALOG_PATH, JSON.stringify(catalog));
  console.log(
    JSON.stringify(
      {
        repaired: bad.length,
        wikiHits,
        fallbacks,
        stillFailingIsSongAnecdote: stillBad.length,
        examples: bad.slice(0, 8).map((t) => ({
          id: t.id,
          name: t.name,
          anecdote: String(t.anecdote || "").slice(0, 140),
        })),
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
