import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { buildApp } from "../app.ts";
import { FileCanvasRepository } from "../modules/canvas/file-canvas-repository.ts";

describe("canvas routes", () => {
  it("saves and loads a canvas", async () => {
    const baseDir = await mkdtemp(join(tmpdir(), "canvas-api-"));
    const app = buildApp({
      canvasRepository: new FileCanvasRepository(baseDir)
    });

    try {
      const canvas = {
        entities: [
          {
            id: "cluster-1",
            type: "VMwareCluster",
            name: "Cluster 1",
            attributes: {}
          }
        ],
        relationships: []
      };

      const putResponse = await app.inject({
        method: "PUT",
        url: "/api/canvas/demo-canvas",
        payload: canvas
      });

      assert.equal(putResponse.statusCode, 200);
      assert.deepEqual(putResponse.json(), {
        id: "demo-canvas",
        ...canvas
      });

      const getResponse = await app.inject({
        method: "GET",
        url: "/api/canvas/demo-canvas"
      });

      assert.equal(getResponse.statusCode, 200);
      assert.deepEqual(getResponse.json(), {
        id: "demo-canvas",
        ...canvas
      });
    } finally {
      await app.close();
      await rm(baseDir, { recursive: true, force: true });
    }
  });

  it("validates a stored canvas", async () => {
    const baseDir = await mkdtemp(join(tmpdir(), "canvas-api-"));
    const app = buildApp({
      canvasRepository: new FileCanvasRepository(baseDir)
    });

    try {
      await app.inject({
        method: "PUT",
        url: "/api/canvas/demo-canvas",
        payload: {
          entities: [
            {
              id: "cluster-1",
              type: "VMwareCluster",
              name: "Cluster 1",
              attributes: {}
            }
          ],
          relationships: []
        }
      });

      const response = await app.inject({
        method: "POST",
        url: "/api/canvas/demo-canvas/validate"
      });

      assert.equal(response.statusCode, 200);
      assert.deepEqual(response.json(), {
        valid: false,
        issues: [
          {
            code: "cluster-missing-datastore",
            entityId: "cluster-1",
            message: "VMware cluster cluster-1 is missing a datastore relationship."
          }
        ]
      });
    } finally {
      await app.close();
      await rm(baseDir, { recursive: true, force: true });
    }
  });
});
