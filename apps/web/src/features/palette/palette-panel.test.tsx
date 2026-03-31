import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PalettePanel } from "./palette-panel";

test("renders the core topology palette items", () => {
  const markup = renderToStaticMarkup(<PalettePanel />);

  assert.match(markup, /플랫폼/);
  assert.match(markup, /연산/);
  assert.match(markup, /서버/);
  assert.match(markup, /가상화 설계/);
  assert.match(markup, /네트워크 스위치/);
  assert.match(markup, /스토리지/);
  assert.match(markup, /케이블/);
  assert.match(markup, /정책/);
  assert.match(markup, /compute \/ server \/ esxi-host/);
  assert.match(markup, /compute \/ server \/ physical \/ linux/);
  assert.match(markup, /network \/ switch \/ l4/);
  assert.match(markup, /storage \/ storage-array \/ hci/);
  assert.match(markup, /cable \/ cable \/ copper-patch/);
  assert.match(markup, /ESXi/);
  assert.match(markup, /가상화 진입점/);
  assert.match(markup, /virtualization \/ vmware-cluster/);
  assert.match(markup, /palette-cluster__/);
  assert.match(markup, /palette-card--entry-point/);
});
