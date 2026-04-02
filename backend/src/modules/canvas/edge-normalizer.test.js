const test = require("node:test");
const assert = require("node:assert/strict");
const { normalizeEdge } = require("./edge-normalizer");

test("normalizes cable metadata with defaults", () => {
  const edge = normalizeEdge({
    fromObjectId: "obj-a",
    toObjectId: "obj-b"
  });

  assert.equal(edge.type, "cable");
  assert.equal(edge.meta.cableType, "LC");
  assert.equal(edge.meta.linkSpeed, "10G");
});

test("preserves explicit cable metadata", () => {
  const edge = normalizeEdge({
    fromObjectId: "obj-a",
    toObjectId: "obj-b",
    meta: {
      cableType: "UTP",
      linkSpeed: "1G"
    }
  });

  assert.equal(edge.meta.cableType, "UTP");
  assert.equal(edge.meta.linkSpeed, "1G");
});
