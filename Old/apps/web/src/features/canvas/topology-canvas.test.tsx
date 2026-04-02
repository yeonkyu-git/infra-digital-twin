import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { createPaletteDragPayload, PALETTE_DRAG_MIME, parsePaletteDragPayload } from "../palette/palette-dnd";
import { useCanvasStore } from "../../store/canvas-store";
import {
  createCanvasNodeFromPaletteItem,
  getCanvasDropPosition,
  getCanvasDragPosition,
  TopologyCanvas
} from "./topology-canvas";

test("renders the Korean empty state and canvas toolbar", () => {
  useCanvasStore.getState().resetCanvas();

  const markup = renderToStaticMarkup(<TopologyCanvas />);

  assert.match(markup, /설계 캔버스/);
  assert.match(markup, /오브젝트를 배치해 구성을 시작하세요\./);
  assert.match(markup, /저장/);
  assert.match(markup, /불러오기/);
  assert.match(markup, /검증/);
});

test("marks the selected node with a stable data attribute", () => {
  useCanvasStore.getState().resetCanvas();
  useCanvasStore.getState().setCanvas({
    id: "canvas-1",
    nodes: [
      {
        id: "zone-1",
        type: "Zone",
        name: "Production",
        position: { x: 64, y: 72 },
        attributes: { purpose: "Production" }
      },
      {
        id: "server-1",
        type: "PhysicalServer",
        name: "esx-01",
        position: { x: 320, y: 180 },
        attributes: { os: "ESXi" }
      }
    ],
    edges: [
      { id: "edge-1", from: "zone-1", to: "server-1", type: "contains" }
    ],
    selectedEntityId: "server-1"
  });

  const markup = renderToStaticMarkup(<TopologyCanvas />);

  assert.match(markup, /Production/);
  assert.match(markup, /esx-01/);
  assert.match(markup, /contains/);
  assert.match(markup, /data-selected="true"/);
  assert.match(markup, /aria-pressed="true"/);
  assert.match(markup, /data-canvas-stage="true"/);
  assert.match(markup, /data-node-id="server-1"/);
});

test("creates a canvas node from a palette drag payload at the drop position", () => {
  const payload = createPaletteDragPayload({
    type: "PhysicalServer",
    title: "ESXi",
    attributes: { os: "ESXi", role: "esxi" },
    category: "compute",
    subtype: "server",
    role: "esxi"
  });
  const item = parsePaletteDragPayload(PALETTE_DRAG_MIME, payload);

  assert.ok(item);

  const position = getCanvasDropPosition(
    { clientX: 320, clientY: 250 },
    { left: 0, top: 0, width: 800, height: 600 }
  );
  const node = createCanvasNodeFromPaletteItem(item, position, {
    now: () => 1711958400000,
    random: () => 0.25
  });

  assert.deepEqual(position, { x: 228, y: 206 });
  assert.match(node.id, /^physicalserver-/);
  assert.equal(node.type, "PhysicalServer");
  assert.equal(node.name, "ESXi");
  assert.deepEqual(node.position, { x: 228, y: 206 });
  assert.deepEqual(node.attributes, { os: "ESXi", role: "esxi" });
});

test("computes free drag positions without grid snapping", () => {
  const position = getCanvasDragPosition(
    { x: 120, y: 180 },
    { x: 200, y: 240 },
    { x: 253, y: 317 },
    { left: 0, top: 0, width: 800, height: 600 }
  );

  assert.deepEqual(position, { x: 173, y: 257 });
});
