import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LayerToolbar } from "./layer-toolbar";

test("renders the Korean layer labels and active states", () => {
  const markup = renderToStaticMarkup(<LayerToolbar activeLayers={["physical", "backup"]} />);

  assert.match(markup, /물리/);
  assert.match(markup, /가상/);
  assert.match(markup, /백업/);
  assert.match(markup, /role="toolbar"/);
  assert.match(markup, /aria-label="레이어 전환"/);
  assert.equal((markup.match(/aria-pressed="true"/g) ?? []).length, 2);
  assert.equal((markup.match(/<button/g) ?? []).length, 3);
});
