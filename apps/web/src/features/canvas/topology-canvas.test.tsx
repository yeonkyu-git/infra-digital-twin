import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { useCanvasStore } from "../../store/canvas-store";
import { TopologyCanvas } from "./topology-canvas";

test("renders topology nodes and edges from the store", () => {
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
    ]
  });

  const markup = renderToStaticMarkup(<TopologyCanvas />);

  assert.match(markup, /Production/);
  assert.match(markup, /esx-01/);
  assert.match(markup, /contains/);
});
