import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LayerToolbar } from "./layer-toolbar";

test("renders the active layer controls", () => {
  const markup = renderToStaticMarkup(<LayerToolbar activeLayers={["physical", "backup"]} />);

  assert.match(markup, /physical/);
  assert.match(markup, /virtual/);
  assert.match(markup, /backup/);
  assert.match(markup, /aria-pressed="true"/);
});
