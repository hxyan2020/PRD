import assert from "node:assert/strict";
import { createTranslateHandler } from "../api/translate.js";
import { TRANSLATE_API_PATH, translateProse } from "../src/lyrics-translate.js";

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

const yellow =
  '"Yellow" is a song by the British rock band Coldplay from their debut studio album, Parachutes (2000).';

const handler = createTranslateHandler({
  translate: {
    prose: async () => ({
      needed: true,
      text: yellow,
      translated: "《Yellow》是英国摇滚乐队 Coldplay 的一首歌曲，收录在首张专辑《Parachutes》（2000 年）中。",
    }),
  },
});

const res = mockRes();
await handler({ method: "POST", body: { text: yellow, locale: "zh", mode: "prose" } }, res);
assert.equal(res.statusCode, 200);
const payload = JSON.parse(res.body);
assert.equal(payload.ok, true);
assert.match(payload.translated, /摇滚乐队|Coldplay/);

const passthrough = mockRes();
await handler({ method: "POST", body: { text: "你好世界", locale: "zh" } }, passthrough);
assert.equal(passthrough.statusCode, 200);
assert.equal(JSON.parse(passthrough.body).needed, false);

const client = await translateProse(yellow, "zh", {
  cache: new Map(),
  fetchFn: async (url, options) => {
    assert.equal(url, TRANSLATE_API_PATH);
    assert.equal(options.method, "POST");
    return {
      ok: true,
      json: async () => ({
        ok: true,
        translated: "《Yellow》是酷玩乐队的歌曲。",
      }),
    };
  },
});
assert.equal(client.source, "api");
assert.match(client.translated, /酷玩乐队|歌曲/);

console.log("translate api tests ok");
