import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { InspectorPanel } from "./inspector-panel";

test("renders the selected entity, relationships, and active layer badges", () => {
  const markup = renderToStaticMarkup(
    <InspectorPanel
      selectedEntity={{
        id: "server-1",
        type: "PhysicalServer",
        name: "esx-01",
        attributes: {
          os: "ESXi",
          role: "compute"
        }
      }}
      relationships={[
        { id: "rel-1", type: "contains", from: "zone-1", to: "server-1" },
        { id: "rel-2", type: "connectsTo", from: "server-1", to: "switch-1" }
      ]}
      activeLayers={["physical", "virtual", "backup"]}
    />
  );

  assert.match(markup, /esx-01/);
  assert.match(markup, /PhysicalServer/);
  assert.match(markup, /OS/);
  assert.match(markup, /ESXi/);
  assert.match(markup, /contains/);
  assert.match(markup, /connectsTo/);
  assert.match(markup, /physical/);
  assert.match(markup, /virtual/);
  assert.match(markup, /backup/);
});
