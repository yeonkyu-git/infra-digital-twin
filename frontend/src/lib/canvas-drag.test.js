import assert from "node:assert/strict";
import test from "node:test";

import { applyDragDelta, createDragSnapshot } from "./canvas-drag.js";

test("createDragSnapshot freezes all selected ids when lead object is selected", () => {
  const objects = [
    { id: "a", position: { x: 100, y: 100 } },
    { id: "b", position: { x: 240, y: 160 } },
    { id: "c", position: { x: 360, y: 220 } }
  ];

  const snapshot = createDragSnapshot({
    objects,
    leadId: "b",
    selectedIds: ["a", "b"],
    pointer: { x: 300, y: 200 }
  });

  assert.equal(snapshot.leadId, "b");
  assert.deepEqual(snapshot.ids, ["a", "b"]);
  assert.deepEqual(snapshot.origins, [
    { id: "a", x: 100, y: 100 },
    { id: "b", x: 240, y: 160 }
  ]);
});

test("applyDragDelta moves every frozen object in the drag snapshot", () => {
  const objects = [
    { id: "a", position: { x: 100, y: 100 } },
    { id: "b", position: { x: 240, y: 160 } },
    { id: "c", position: { x: 360, y: 220 } }
  ];

  const snapshot = createDragSnapshot({
    objects,
    leadId: "b",
    selectedIds: ["a", "b"],
    pointer: { x: 300, y: 200 }
  });

  applyDragDelta({
    objects,
    snapshot,
    pointer: { x: 340, y: 250 },
    bounds: { width: 900, height: 700 },
    margin: 32,
    nodeSize: { width: 148, height: 148 }
  });

  assert.deepEqual(objects.map((item) => item.position), [
    { x: 140, y: 150 },
    { x: 280, y: 210 },
    { x: 360, y: 220 }
  ]);
});
