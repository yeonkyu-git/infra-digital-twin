const test = require("node:test");
const assert = require("node:assert/strict");
const { normalizeCanvasPayload } = require("./normalizer");

test("preserves edge payload alongside objects", () => {
  const canvas = normalizeCanvasPayload({
    objects: [
      {
        id: "obj-1",
        type: "l3-switch",
        category: "network",
        name: "Core Switch",
        meta: {
          vendor: "Cisco",
          model: "9500",
          mgmtIp: "10.1.0.1",
          routingMode: "dynamic"
        }
      }
    ],
    edges: [
      {
        id: "edge-1",
        type: "cable",
        fromObjectId: "obj-1",
        toObjectId: "obj-2"
      }
    ]
  });

  assert.equal(canvas.objects.length, 1);
  assert.equal(canvas.edges.length, 1);
  assert.equal(canvas.edges[0].type, "cable");
});
