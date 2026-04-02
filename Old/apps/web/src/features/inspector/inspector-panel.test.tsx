import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { InspectorPanel } from "./inspector-panel";

test("renders a compact empty state when nothing is selected", () => {
  const markup = renderToStaticMarkup(<InspectorPanel selectedEntity={null} activeLayers={["physical"]} />);

  assert.match(markup, /인스펙터/);
  assert.match(markup, /상세 정보/);
  assert.match(markup, /선택된 엔티티가 없습니다\./);
  assert.doesNotMatch(markup, /inspector-section__/);
});

test("renders korean detail sections for the selected entity", () => {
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
  assert.match(markup, /기본 정보/);
  assert.match(markup, /속성/);
  assert.match(markup, /연결 관계/);
  assert.match(markup, /리스크 검토/);
  assert.match(markup, /AI 권고/);
  assert.match(markup, /운영 체제/);
  assert.match(markup, /ESXi/);
  assert.match(markup, /contains/);
  assert.match(markup, /connectsTo/);
  assert.match(markup, /physical/);
  assert.match(markup, /virtual/);
  assert.match(markup, /backup/);
});
