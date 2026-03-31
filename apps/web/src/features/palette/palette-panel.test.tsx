import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PalettePanel } from "./palette-panel";

test("renders the core topology palette items", () => {
  const markup = renderToStaticMarkup(<PalettePanel />);

  assert.match(markup, /구역/);
  assert.match(markup, /플랫폼/);
  assert.match(markup, /물리서버/);
  assert.match(markup, /스위치/);
  assert.match(markup, /클러스터/);
  assert.match(markup, /데이터스토어/);
  assert.match(markup, /가상머신/);
  assert.match(markup, /백업정책/);
});
