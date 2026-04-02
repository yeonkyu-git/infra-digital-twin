const test = require("node:test");
const assert = require("node:assert/strict");
const { validateEdge } = require("./edge-validator");

const objects = [{ id: "obj-a" }, { id: "obj-b" }];

test("accepts valid cable edge metadata", () => {
  const error = validateEdge(
    {
      fromObjectId: "obj-a",
      toObjectId: "obj-b",
      meta: {
        cableType: "LC",
        linkSpeed: "10G"
      }
    },
    objects
  );

  assert.equal(error, null);
});

test("rejects invalid cable type", () => {
  const error = validateEdge(
    {
      fromObjectId: "obj-a",
      toObjectId: "obj-b",
      meta: {
        cableType: "DAC",
        linkSpeed: "10G"
      }
    },
    objects
  );

  assert.match(error, /LC/);
});
