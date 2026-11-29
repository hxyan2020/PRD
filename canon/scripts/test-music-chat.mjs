import assert from "node:assert/strict";
import { createMusicChatHandler } from "../api/music-chat.js";
import { chatContextFromTrack, sendMusicChat, trimChatHistory } from "../src/music-chat.js";
import { CHAT } from "../src/chat-messages.js";
import { LANGUAGE_IDS } from "../src/i18n.js";

assert.deepEqual(
  trimChatHistory([
    { role: "user", content: "a" },
    { role: "assistant", content: "b" },
    { role: "user", content: "  " },
  ]),
  [
    { role: "user", content: "a" },
    { role: "assistant", content: "b" },
  ]
);

assert.deepEqual(chatContextFromTrack({ name: "Yellow", singer: "Coldplay", band: "—", genre: "alt rock", year: 2000 }), {
  name: "Yellow",
  singer: "Coldplay",
  band: "—",
  composer: "",
  genre: "alt rock",
  year: 2000,
});

const chatKeys = Object.keys(CHAT.en).sort();
for (const locale of LANGUAGE_IDS) {
  assert.deepEqual(Object.keys(CHAT[locale]).sort(), chatKeys, `${locale} chat keys`);
}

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

const handler = createMusicChatHandler({
  chat: async () => "Coldplay is a British rock band formed in London in 1996.",
});
const res = mockRes();
await handler({ method: "POST", body: { message: "Who is Coldplay?", locale: "en" } }, res);
assert.equal(res.statusCode, 200);
const payload = JSON.parse(res.body);
assert.equal(payload.ok, true);
assert.match(payload.reply, /Coldplay/);

const empty = mockRes();
await handler({ method: "POST", body: { message: "   " } }, empty);
assert.equal(empty.statusCode, 400);

const grounded = createMusicChatHandler({
  chat: async () => null,
});
const wikiRes = mockRes();
await grounded(
  {
    method: "POST",
    body: {
      message: "Who is Coldplay?",
    },
  },
  wikiRes
);
assert.equal(wikiRes.statusCode, 200);
assert.match(JSON.parse(wikiRes.body).reply, /Coldplay/i);

const client = await sendMusicChat({
  message: "hi",
  fetchFn: async () => ({
    ok: true,
    json: async () => ({ ok: true, reply: "Hello from Canon music chat.", source: "openai" }),
  }),
});
assert.equal(client.ok, true);
assert.match(client.reply, /Hello/);

console.log("music chat tests ok");
