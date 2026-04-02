import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LayerToolbar } from "../layers";
import { StudioTopbar } from "./studio-topbar";

test("renders the Korean studio top bar actions and layer labels", () => {
  const markup = renderToStaticMarkup(
    <StudioTopbar layerToolbar={<LayerToolbar activeLayers={["physical", "backup"]} />} />
  );

  assert.match(markup, /인프라 디지털 트윈/);
  assert.match(markup, /설계 스튜디오/);
  assert.match(markup, /토폴로지 작업 공간/);
  assert.match(markup, /새 캔버스/);
  assert.match(markup, /저장/);
  assert.match(markup, /불러오기/);
  assert.match(markup, /검증/);
  assert.match(markup, /AI 리뷰/);
  assert.match(markup, /물리/);
  assert.match(markup, /가상/);
  assert.match(markup, /백업/);
});
