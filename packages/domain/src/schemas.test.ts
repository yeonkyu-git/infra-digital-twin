import { describe, expect, it } from "vitest";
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

    expect(result.success).toBe(true);
  });

  it("rejects unknown entity types", () => {
    const result = entitySchema.safeParse({
      id: "x",
      type: "Unknown",
      name: "bad",
      attributes: {}
    });

    expect(result.success).toBe(false);
  });

  it("accepts a relationship", () => {
    const result = relationshipSchema.safeParse({
      from: "server-1",
      to: "cluster-1",
      type: "belongsTo"
    });

    expect(result.success).toBe(true);
  });

  it("accepts a project profile", () => {
    const result = projectProfileSchema.safeParse({
      environmentType: "production",
      availability: "high",
      drRequirement: "warm-standby",
      backupExpectation: "daily",
      costSensitivity: "medium"
    });

    expect(result.success).toBe(true);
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

    expect(result.success).toBe(true);
  });
});
