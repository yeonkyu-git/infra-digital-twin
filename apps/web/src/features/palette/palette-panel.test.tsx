import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PalettePanel } from "./palette-panel";

test("renders the stepwise global palette structure", () => {
  const markup = renderToStaticMarkup(<PalettePanel />);

  assert.match(markup, /대분류/);
  assert.match(markup, /중분류/);
  assert.match(markup, /문맥 분류/);
  assert.match(markup, /실제 오브젝트/);
  assert.match(markup, /서버/);
  assert.match(markup, /물리 서버/);
  assert.match(markup, /역할/);
  assert.match(markup, /ESXi/);
  assert.doesNotMatch(markup, /platform \/ zone \/ platform/);
});

test("shows contextual ESXi branches only after ESXi-role selection", () => {
  const defaultMarkup = renderToStaticMarkup(<PalettePanel />);
  const contextualMarkup = renderToStaticMarkup(
    <PalettePanel
      selectedServer={{
        type: "PhysicalServer",
        role: "esxi",
        attributes: { os: "ESXi" }
      }}
    />
  );

  assert.doesNotMatch(defaultMarkup, /가상화/);
  assert.match(contextualMarkup, /가상화/);
  assert.match(contextualMarkup, /네트워크/);
  assert.match(contextualMarkup, /스토리지/);
  assert.match(contextualMarkup, /백업/);
  assert.match(contextualMarkup, /보호/);
});
