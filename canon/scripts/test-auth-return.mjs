import assert from "node:assert/strict";
import {
  AUTH_RETURN_HASH_KEY,
  parseRoute,
  rememberAuthReturnHash,
  routeHash,
  takeAuthReturnHash,
} from "../src/pages.js";

function memoryStore() {
  return {
    data: new Map(),
    getItem(key) {
      return this.data.has(key) ? this.data.get(key) : null;
    },
    setItem(key, value) {
      this.data.set(key, String(value));
    },
    removeItem(key) {
      this.data.delete(key);
    },
  };
}

const store = memoryStore();
rememberAuthReturnHash("archive", "Q136002426", store);
assert.equal(store.getItem(AUTH_RETURN_HASH_KEY), "archive&t=Q136002426");
rememberAuthReturnHash("profile", "", store);
assert.equal(store.getItem(AUTH_RETURN_HASH_KEY), "archive&t=Q136002426");
assert.equal(takeAuthReturnHash(store), "archive&t=Q136002426");
assert.equal(takeAuthReturnHash(store), "");
assert.equal(parseRoute(`#${routeHash("archive", "Q136002426")}`).page, "archive");
assert.equal(parseRoute(`#${routeHash("home", "")}`).page, "home");

rememberAuthReturnHash("home", "", store);
assert.equal(takeAuthReturnHash(store), "");
console.log("auth return hash tests ok");
