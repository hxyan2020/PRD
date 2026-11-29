import assert from "node:assert/strict";
import {
  SELECTION_EXCLUDE,
  buildSelectionPrompt,
  nodeIsExcluded,
  parseExplainPayload,
  readPageSelection,
  selectionIconStyle,
} from "../src/selection-chat.js";

assert.match(SELECTION_EXCLUDE, /\.menu-bar/);
assert.match(SELECTION_EXCLUDE, /\.site-footer/);
assert.match(SELECTION_EXCLUDE, /\.mast/);

assert.equal(
  nodeIsExcluded({
    nodeType: 1,
    closest(sel) {
      if (sel.includes(".menu-bar")) return {};
      return null;
    },
  }),
  true
);

assert.equal(
  nodeIsExcluded({
    nodeType: 1,
    closest(sel) {
      if (sel === ".app") return {};
      if (sel.includes(".menu-bar")) return null;
      return null;
    },
  }),
  false
);

const empty = readPageSelection(() => null);
assert.deepEqual(empty, { text: "", rect: null, allowed: false });

const allowed = readPageSelection(() => ({
  isCollapsed: false,
  rangeCount: 1,
  toString: () => "  Yellow  coldplay  ",
  getRangeAt: () => ({
    commonAncestorContainer: {
      nodeType: 1,
      closest(sel) {
        if (sel === ".app") return {};
        return null;
      },
    },
    getBoundingClientRect: () => ({ top: 120, left: 80, right: 200, bottom: 140, width: 120, height: 20 }),
  }),
}));
assert.equal(allowed.allowed, true);
assert.equal(allowed.text, "Yellow coldplay");
assert.equal(allowed.rect.top, 120);

const blocked = readPageSelection(() => ({
  isCollapsed: false,
  rangeCount: 1,
  toString: () => "Menu label",
  getRangeAt: () => ({
    commonAncestorContainer: {
      nodeType: 1,
      closest(sel) {
        if (sel.includes(".menu-bar")) return {};
        return null;
      },
    },
    getBoundingClientRect: () => ({ top: 10, left: 10, right: 40, bottom: 30, width: 30, height: 20 }),
  }),
}));
assert.equal(blocked.allowed, false);

const style = selectionIconStyle({ top: 120, left: 80, width: 120, height: 20 }, { innerWidth: 800, innerHeight: 600 });
assert.equal(style.position, "fixed");
assert.match(style.top, /px$/);
assert.match(style.left, /px$/);

assert.match(buildSelectionPrompt("synth-pop"), /synth-pop/);
assert.deepEqual(parseExplainPayload({ reply: "A bright genre.", followUps: ["Who invented it?", "", "What next?"] }), {
  reply: "A bright genre.",
  followUps: ["Who invented it?", "What next?"],
});

console.log("selection chat tests ok");
