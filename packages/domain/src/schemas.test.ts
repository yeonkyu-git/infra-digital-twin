import assert from "node:assert/strict";
import test from "node:test";
import { aiReviewRequestSchema, entitySchema, projectProfileSchema, relationshipSchema } from "./schemas.ts";

test("accepts a known entity type", () => {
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

test("rejects unknown entity types", () => {
  const result = entitySchema.safeParse({
    id: "x",
    type: "Unknown",
    name: "bad",
    attributes: {}
  });

  assert.equal(result.success, false);
});

test("accepts a relationship", () => {
  const result = relationshipSchema.safeParse({
    from: "server-1",
    to: "cluster-1",
    type: "belongsTo"
  });

  assert.equal(result.success, true);
});

test("accepts a project profile", () => {
  const result = projectProfileSchema.safeParse({
    environmentType: "production",
    availability: "high",
    drRequirement: "warm-standby",
    backupExpectation: "daily",
    costSensitivity: "medium"
  });

  assert.equal(result.success, true);
});

test("accepts an ai review request", () => {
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
