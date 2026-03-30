import { describe, expect, it } from "vitest";
import { buildApp } from "../app.ts";

describe("health route", () => {
  it("returns ok from the health endpoint", async () => {
    const app = buildApp();
    try {
      const response = await app.inject({ method: "GET", url: "/health" });
      expect(response.statusCode).toBe(200);
      expect(response.json()).toEqual({ ok: true });
    } finally {
      await app.close();
    }
  });
});
