import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { aiReviewRequestSchema, entitySchema, projectProfileSchema, relationshipSchema } from "./schemas.ts";

describe("domain schemas", () => {
  it("accepts a known entity type", () => {
    const result = entitySchema.safeParse({
      id: "zone-1",
      type: "Zone",
      name: "Production",
      attributes: {
        purpose: "Production"
      }
    });

    assert.equal(result.success, true);
  });

  it("rejects unknown entity types", () => {
    const result = entitySchema.safeParse({
      id: "x",
      type: "Unknown",
      name: "bad",
      attributes: {}
    });

    assert.equal(result.success, false);
  });

  it("accepts a relationship", () => {
    const result = relationshipSchema.safeParse({
      from: "server-1",
      to: "cluster-1",
      type: "belongsTo"
    });

    assert.equal(result.success, true);
  });

  it("accepts a project profile", () => {
    const result = projectProfileSchema.safeParse({
      environmentType: "production",
      availability: "high",
      drRequirement: "warm-standby",
      backupExpectation: "daily",
      costSensitivity: "medium"
    });

    assert.equal(result.success, true);
  });

  it("accepts an ai review request", () => {
    const result = aiReviewRequestSchema.safeParse({
      projectProfile: {
        environmentType: "production",
        availability: "high",
        drRequirement: "warm-standby",
        backupExpectation: "daily",
        costSensitivity: "medium"
      },
      topologySummary: "Cluster A has one uplink"
    });

    assert.equal(result.success, true);
  });
});
