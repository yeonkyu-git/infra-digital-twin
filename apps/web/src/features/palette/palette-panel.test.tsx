import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PalettePanel } from "./palette-panel";

test("renders the core topology palette items", () => {
  const markup = renderToStaticMarkup(<PalettePanel />);

  assert.match(markup, /Zone/);
  assert.match(markup, /Platform/);
  assert.match(markup, /Physical Server/);
  assert.match(markup, /Physical Switch/);
  assert.match(markup, /VMware Cluster/);
  assert.match(markup, /Datastore/);
  assert.match(markup, /Backup Policy/);
});
