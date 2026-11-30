import {
  applySpotifyMatch,
  marketForCountry,
  needsSpotifyPlayer,
  pickSpotifySearchMatch,
  searchTracksPath,
  spotifyResolveQuery,
} from "../src/beyond.js";

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

function parseBody(req) {
  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return null;
    }
  }
  return body && typeof body === "object" ? body : null;
}

function spotifyCredentials() {
  const id = process.env.SPOTIFY_CLIENT_ID || process.env.VITE_SPOTIFY_CLIENT_ID || "";
  const secret = process.env.SPOTIFY_CLIENT_SECRET || "";
  return id && secret ? { id, secret } : null;
}

async function spotifyAccessToken(credentials) {
  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${credentials.id}:${credentials.secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || !payload.access_token) return "";
  return payload.access_token;
}

async function searchSpotifyTrack(track, token) {
  const query = spotifyResolveQuery(track);
  if (!query || !token) return null;
  const path = searchTracksPath({
    query,
    market: marketForCountry(track.releaseCountry),
    limit: 5,
  });
  const response = await fetch(`https://api.spotify.com/v1${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) return null;
  return pickSpotifySearchMatch(payload, track);
}

export async function attachSpotifyPlayers(tracks, { token } = {}) {
  const list = Array.isArray(tracks) ? tracks : [];
  if (!list.length) return list;
  let access = token || "";
  if (!access) {
    const credentials = spotifyCredentials();
    if (!credentials) return list;
    access = await spotifyAccessToken(credentials);
    if (!access) return list;
  }
  const out = [];
  for (const track of list) {
    if (!needsSpotifyPlayer(track)) {
      out.push(track);
      continue;
    }
    try {
      const match = await searchSpotifyTrack(track, access);
      out.push(match ? applySpotifyMatch(track, match) : track);
    } catch {
      out.push(track);
    }
  }
  return out;
}

export function createResolveSpotifyHandler({ resolve } = {}) {
  const run = resolve || (async (track) => {
    const [next] = await attachSpotifyPlayers([track]);
    return next || track;
  });

  return async function handler(req, res) {
    if (req.method !== "POST") {
      json(res, 405, { ok: false, error: "method", track: null });
      return;
    }
    const body = parseBody(req);
    const track = body?.track && typeof body.track === "object" ? body.track : null;
    if (!track || !String(track.name || "").trim()) {
      json(res, 400, { ok: false, error: "empty", track: null });
      return;
    }
    if (!needsSpotifyPlayer(track)) {
      json(res, 200, { ok: true, track, source: "passthrough" });
      return;
    }
    try {
      const next = await run(track);
      json(res, 200, {
        ok: Boolean(next?.spotifyEmbedUrl),
        track: next || track,
        source: next?.spotifyEmbedUrl ? "spotify" : "unresolved",
      });
    } catch {
      json(res, 503, { ok: false, error: "unavailable", track });
    }
  };
}

export default createResolveSpotifyHandler();
