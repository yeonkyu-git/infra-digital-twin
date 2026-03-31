import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { useCanvasStore } from "../../store/canvas-store";
import { TopologyCanvas } from "./topology-canvas";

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
});
