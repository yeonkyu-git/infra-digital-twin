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
  assert.match(markup, /상세 정보/);
  assert.match(markup, /선택한 오브젝트가 없습니다\./);
  assert.match(markup, /프로젝트 프로필/);
  assert.match(markup, /AI 권고/);
  assert.match(markup, /리스크 검토/);
});
