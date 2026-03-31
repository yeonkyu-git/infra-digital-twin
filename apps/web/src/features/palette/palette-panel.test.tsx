import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  advancePaletteNavigatorState,
  createPaletteNavigatorState,
  goBackPaletteNavigatorState
} from "./palette-catalog";
import { PaletteStepperView } from "./palette-panel";

function renderStep(state: Parameters<typeof PaletteStepperView>[0]["state"]) {
  return renderToStaticMarkup(
    <PaletteStepperView state={state} onBack={() => undefined} onAdvance={() => undefined} />
  );
}

test("steps through the palette levels and shows one screen per stage", () => {
  let state = createPaletteNavigatorState();
  let markup = renderStep(state);

  assert.match(markup, /단계 전환/);
  assert.match(markup, /대분류/);
  assert.match(markup, /서버/);
  assert.doesNotMatch(markup, /물리 서버/);
  assert.doesNotMatch(markup, /뒤로 가기/);
  assert.match(markup, /data-kind="branch"/);
  assert.doesNotMatch(markup, /data-kind="leaf"/);

  state = advancePaletteNavigatorState(state, "서버");
  markup = renderStep(state);
  assert.match(markup, /뒤로 가기/);
  assert.match(markup, /중분류/);
  assert.match(markup, /물리 서버/);
  assert.doesNotMatch(markup, /역할/);
  assert.doesNotMatch(markup, /ESXi/);

  state = advancePaletteNavigatorState(state, "물리 서버");
  markup = renderStep(state);
  assert.match(markup, /뒤로 가기/);
  assert.match(markup, /문맥 분류/);
  assert.match(markup, /역할/);
  assert.doesNotMatch(markup, /ESXi/);

  state = advancePaletteNavigatorState(state, "역할");
  markup = renderStep(state);
  assert.match(markup, /뒤로 가기/);
  assert.match(markup, /실제 오브젝트/);
  assert.match(markup, /ESXi/);
  assert.match(markup, /data-kind="leaf"/);

  state = goBackPaletteNavigatorState(state);
  markup = renderStep(state);
  assert.match(markup, /문맥 분류/);
  assert.match(markup, /역할/);
  assert.doesNotMatch(markup, /ESXi/);
});

test("switches to contextual ESXi roots after an ESXi-role server is selected", () => {
  const state = createPaletteNavigatorState({
    type: "PhysicalServer",
    role: "esxi",
    attributes: { os: "ESXi" }
  });

  const markup = renderStep(state);

  assert.match(markup, /문맥 분류/);
  assert.match(markup, /가상화/);
  assert.match(markup, /네트워크/);
  assert.match(markup, /스토리지/);
  assert.match(markup, /워크로드/);
  assert.match(markup, /보호/);
  assert.doesNotMatch(markup, /서버/);
});
