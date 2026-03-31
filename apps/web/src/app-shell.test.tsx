import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AppShell } from "./app-shell";
import { useCanvasStore } from "./store/canvas-store";

test("shows the studio shell regions", () => {
  useCanvasStore.getState().resetCanvas();

  const markup = renderToStaticMarkup(<AppShell />);

  assert.match(markup, /data-testid="studio-topbar"/);
  assert.match(markup, /data-testid="studio-object-rail"/);
  assert.match(markup, /data-testid="studio-canvas-region"/);
  assert.match(markup, /data-testid="studio-inspector-region"/);
  assert.match(markup, /설계 캔버스/);
  assert.match(markup, /오브젝트를 배치해 구성을 시작하세요\./);
  assert.match(markup, /저장/);
  assert.match(markup, /불러오기/);
  assert.match(markup, /검증/);
});
