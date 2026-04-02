import test from "node:test";
import assert from "node:assert/strict";
import { getSelectionBounds, getSelectedObjectIds } from "./selection.js";

test("getSelectionBounds normalizes reverse drag coordinates", () => {
  const bounds = getSelectionBounds({ x: 300, y: 220 }, { x: 120, y: 80 });
  assert.deepEqual(bounds, { left: 120, top: 80, right: 300, bottom: 220 });
});

test("getSelectedObjectIds returns intersecting nodes", () => {
  const ids = getSelectedObjectIds(
    [
      { id: "a", position: { x: 100, y: 100 } },
      { id: "b", position: { x: 320, y: 120 } },
      { id: "c", position: { x: 700, y: 500 } }
    ],
    { left: 90, top: 90, right: 500, bottom: 300 }
  );

  assert.deepEqual(ids, ["a", "b"]);
});
