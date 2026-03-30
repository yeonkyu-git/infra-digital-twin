import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildApp } from "../app.ts";

describe("health route", () => {
  it("returns ok from the health endpoint", async () => {
    const app = buildApp();
    try {
      const response = await app.inject({ method: "GET", url: "/health" });
      assert.equal(response.statusCode, 200);
      assert.deepEqual(response.json(), { ok: true });
    } finally {
      await app.close();
    }
  });
});
