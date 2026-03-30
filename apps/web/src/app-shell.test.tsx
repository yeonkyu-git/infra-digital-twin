import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AppShell } from "./app-shell";

test("shows canvas, profile, copilot, and risk panels together", () => {
  const markup = renderToStaticMarkup(<AppShell />);

  assert.match(markup, /Topology Canvas/);
  assert.match(markup, /Project Profile/);
  assert.match(markup, /AI Copilot/);
  assert.match(markup, /Risk Review/);
});
