import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AppShell } from "./app-shell";

test("shows the studio shell regions", () => {
  const markup = renderToStaticMarkup(<AppShell />);

  assert.match(markup, /data-testid="studio-topbar"/);
  assert.match(markup, /data-testid="studio-object-rail"/);
  assert.match(markup, /data-testid="studio-canvas-region"/);
  assert.match(markup, /data-testid="studio-inspector-region"/);
});
