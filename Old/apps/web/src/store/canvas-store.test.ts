import assert from "node:assert/strict";
import test from "node:test";
import { useCanvasStore } from "./canvas-store";

test("adds a server node to the current canvas", () => {
  useCanvasStore.getState().resetCanvas();

  useCanvasStore.getState().addNode({
    id: "server-1",
    type: "PhysicalServer",
    name: "esx-01",
    position: { x: 120, y: 180 },
    attributes: { os: "ESXi" }
  });

  assert.equal(useCanvasStore.getState().nodes.length, 1);
  assert.equal(useCanvasStore.getState().nodes[0]?.name, "esx-01");
});

test("moves an existing node to an arbitrary position without snapping", () => {
  useCanvasStore.getState().resetCanvas();

  useCanvasStore.getState().addNode({
    id: "server-1",
    type: "PhysicalServer",
    name: "esx-01",
    position: { x: 120, y: 180 },
    attributes: { os: "ESXi" }
  });

  useCanvasStore.getState().moveNode("server-1", { x: 173, y: 227 });

  assert.deepEqual(useCanvasStore.getState().nodes[0]?.position, { x: 173, y: 227 });
});
