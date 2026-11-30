import assert from "node:assert/strict";
import {
  applySpotifyMatch,
  mapItunesTrack,
  needsSpotifyPlayer,
  pickSpotifySearchMatch,
  spotifyEmbedUrlFor,
  spotifyResolveQuery,
} from "../src/beyond.js";
import { createResolveSpotifyHandler } from "../api/resolve-spotify.js";
import { RESOLVE_SPOTIFY_PATH, resolveSpotifyPlayer } from "../src/music-search.js";

assert.match(spotifyEmbedUrlFor("abc123"), /embed\/track\/abc123/);
assert.equal(spotifyEmbedUrlFor(""), "");

const itunes = mapItunesTrack({
  trackId: 99,
  trackName: "Sweet",
  artistName: "Cigarettes After Sex",
  previewUrl: "https://example.com/preview.m4a",
});
assert.equal(needsSpotifyPlayer(itunes), true);
assert.equal(spotifyResolveQuery(itunes), "Sweet Cigarettes After Sex");

const matched = applySpotifyMatch(itunes, {
  id: "4XZIfFcbEU6d80lM6H90EI",
  name: "Sweet",
  artists: [{ name: "Cigarettes After Sex" }],
  external_urls: { spotify: "https://open.spotify.com/track/4XZIfFcbEU6d80lM6H90EI" },
  album: { images: [{ url: "https://example.com/cover.jpg" }] },
  popularity: 72,
});
assert.equal(matched.id, itunes.id);
assert.equal(matched.spotifyId, "4XZIfFcbEU6d80lM6H90EI");
assert.match(matched.spotifyEmbedUrl, /4XZIfFcbEU6d80lM6H90EI/);
assert.equal(needsSpotifyPlayer(matched), false);

const pick = pickSpotifySearchMatch(
  {
    tracks: {
      items: [
        { id: "1", name: "Other", artists: [{ name: "Someone" }] },
        { id: "2", name: "Sweet", artists: [{ name: "Cigarettes After Sex" }] },
      ],
    },
  },
  itunes
);
assert.equal(pick.id, "2");

function mockRes() {
  return {
    statusCode: 0,
    headers: {},
    body: "",
    setHeader(key, value) {
      this.headers[key] = value;
    },
    end(payload) {
      this.body = payload;
    },
  };
}

const handler = createResolveSpotifyHandler({
  resolve: async (track) =>
    applySpotifyMatch(track, {
      id: "resolved1",
      name: track.name,
      artists: [{ name: track.singer }],
      external_urls: { spotify: "https://open.spotify.com/track/resolved1" },
      album: { images: [] },
    }),
});
const res = mockRes();
await handler({ method: "POST", body: { track: itunes } }, res);
assert.equal(res.statusCode, 200);
const payload = JSON.parse(res.body);
assert.equal(payload.ok, true);
assert.match(payload.track.spotifyEmbedUrl, /resolved1/);

const client = await resolveSpotifyPlayer(itunes, {
  fetchFn: async (url, options) => {
    assert.equal(url, RESOLVE_SPOTIFY_PATH);
    assert.equal(options.method, "POST");
    return {
      ok: true,
      json: async () => ({ ok: true, track: matched, source: "spotify" }),
    };
  },
});
assert.equal(client.ok, true);
assert.match(client.track.spotifyEmbedUrl, /4XZIfFcbEU6d80lM6H90EI/);

console.log("resolve spotify tests ok");
