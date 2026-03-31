import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  advancePaletteNavigatorState,
  createPaletteNavigatorState,
  goBackPaletteNavigatorState,
  GLOBAL_PALETTE_ROOTS,
  ESXI_CONTEXTUAL_ROOTS
} from "./palette-catalog";
import { PaletteStepperView } from "./palette-panel";

function renderStep(state: Parameters<typeof PaletteStepperView>[0]["state"]) {
  return renderToStaticMarkup(
    <PaletteStepperView state={state} onBack={() => undefined} onAdvance={() => undefined} />
  );
}

test("steps through the palette levels and shows one screen per stage", () => {
  const serverRoot = GLOBAL_PALETTE_ROOTS[0];
  const physicalServer = serverRoot.children?.[0];
  const serverRole = physicalServer?.children?.[0];
  const esxiLeaf = serverRole?.children?.[0];

  assert.ok(serverRoot);
  assert.ok(physicalServer);
  assert.ok(serverRole);
  assert.ok(esxiLeaf);

  let state = createPaletteNavigatorState();
  let markup = renderStep(state);

  assert.ok(markup.includes("단계 전환"));
  assert.ok(markup.includes(serverRoot.level));
  assert.ok(markup.includes(serverRoot.label));
  assert.ok(!markup.includes(physicalServer.label));
  assert.ok(!markup.includes("뒤로 가기"));
  assert.ok(markup.includes('data-kind="branch"'));
  assert.ok(!markup.includes('data-kind="leaf"'));

  state = advancePaletteNavigatorState(state, serverRoot.label);
  markup = renderStep(state);
  assert.ok(markup.includes("뒤로 가기"));
  assert.ok(markup.includes(physicalServer.level));
  assert.ok(markup.includes(physicalServer.label));
  assert.ok(markup.includes(serverRoot.label));
  assert.ok(!markup.includes(serverRole.label));
  assert.ok(!markup.includes(esxiLeaf.label));

  state = advancePaletteNavigatorState(state, physicalServer.label);
  markup = renderStep(state);
  assert.ok(markup.includes("뒤로 가기"));
  assert.ok(markup.includes(serverRole.level));
  assert.ok(markup.includes(serverRole.label));
  assert.ok(!markup.includes(esxiLeaf.label));

  state = advancePaletteNavigatorState(state, serverRole.label);
  markup = renderStep(state);
  assert.ok(markup.includes("뒤로 가기"));
  assert.ok(markup.includes(esxiLeaf.level));
  assert.ok(markup.includes(esxiLeaf.label));
  assert.ok(markup.includes('data-kind="leaf"'));
  assert.ok(markup.includes('data-entity-type="PhysicalServer"'));
  assert.ok(markup.includes('data-palette-node="leaf"'));

  state = goBackPaletteNavigatorState(state);
  markup = renderStep(state);
  assert.ok(markup.includes(serverRole.level));
  assert.ok(markup.includes(serverRole.label));
  assert.ok(!markup.includes(esxiLeaf.label));
});

test("switches to contextual ESXi roots after an ESXi-role server is selected", () => {
  const markup = renderStep(
    createPaletteNavigatorState({
      type: "PhysicalServer",
      role: "esxi",
      attributes: { os: "ESXi" }
    })
  );

  assert.ok(markup.includes(ESXI_CONTEXTUAL_ROOTS[0].level));
  assert.ok(markup.includes(ESXI_CONTEXTUAL_ROOTS[0].label));
  assert.ok(markup.includes(ESXI_CONTEXTUAL_ROOTS[1].label));
  assert.ok(markup.includes(ESXI_CONTEXTUAL_ROOTS[2].label));
  assert.ok(markup.includes(ESXI_CONTEXTUAL_ROOTS[3].label));
  assert.ok(markup.includes(ESXI_CONTEXTUAL_ROOTS[4].label));
  assert.ok(!markup.includes(GLOBAL_PALETTE_ROOTS[0].label));
});
