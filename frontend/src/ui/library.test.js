import test from "node:test";
import assert from "node:assert/strict";
import { renderLibrary } from "./library.js";

test("renderLibrary marks palette items as draggable drag sources", () => {
  const paletteElement = { innerHTML: "" };
  const catalog = [
    {
      category: "compute",
      label: "컴퓨팅",
      items: [
        {
          type: "bare-metal-server",
          label: "베어메탈 서버",
          libraryMeta: "물리 컴퓨트"
        }
      ]
    }
  ];

  renderLibrary(paletteElement, catalog);

  assert.match(paletteElement.innerHTML, /draggable="true"/);
  assert.match(paletteElement.innerHTML, /data-object-type="bare-metal-server"/);
  assert.match(paletteElement.innerHTML, /Computing/);
  assert.match(paletteElement.innerHTML, /Bare Metal Server/);
  assert.match(paletteElement.innerHTML, /Physical Compute/);
});
