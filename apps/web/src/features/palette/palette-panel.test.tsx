import assert from "node:assert/strict";
import test from "node:test";
import { resolveContextualPalettePath, resolvePalettePath } from "./palette-catalog";

test("defines the global four-step palette flow and ESXi physical-server leaf", () => {
  const resolved = resolvePalettePath(["서버", "물리 서버", "역할", "ESXi"]);

  assert.deepEqual(resolved.levels.map((level) => level.label), [
    "대분류",
    "중분류",
    "문맥 분류",
    "실제 오브젝트"
  ]);
  assert.equal(resolved.current.label, "ESXi");
  assert.equal(resolved.current.leafItem?.type, "PhysicalServer");
  assert.equal(resolved.current.leafItem?.attributes.os, "ESXi");
  assert.equal(resolved.current.leafItem?.attributes.role, "esxi");
});

test("exposes contextual ESXi branches only for selected ESXi-role servers", () => {
  const esxiContext = resolveContextualPalettePath(
    {
      type: "PhysicalServer",
      role: "esxi",
      attributes: { os: "ESXi" }
    },
    ["가상화"]
  );
  const linuxContext = resolveContextualPalettePath(
    {
      type: "PhysicalServer",
      role: "physical",
      attributes: { os: "Linux" }
    },
    ["가상화"]
  );

  assert.deepEqual(esxiContext.children.map((item) => item.label), [
    "가상화",
    "네트워크",
    "스토리지",
    "백업",
    "보호"
  ]);
  assert.equal(linuxContext.children.length, 0);
});
