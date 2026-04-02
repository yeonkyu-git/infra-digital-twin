import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import { buildApp } from "../app.ts";
import { buildRiskReviewPrompt } from "../modules/ai/prompt-builder.ts";

describe("ai prompt builder", () => {
  it("includes project profile and topology summary in the review prompt", () => {
    const prompt = buildRiskReviewPrompt({
      projectProfile: { availability: "high", environmentType: "production" },
      topologySummary: "Cluster A has one uplink"
    });

    assert.match(prompt, /availability: high/);
    assert.match(prompt, /Cluster A has one uplink/);
  });
});

describe("ai routes", () => {
  const originalOpenAiApiKey = process.env.OPENAI_API_KEY;

  beforeEach(() => {
    delete process.env.OPENAI_API_KEY;
  });

  afterEach(() => {
    if (originalOpenAiApiKey === undefined) {
      delete process.env.OPENAI_API_KEY;
      return;
    }

    process.env.OPENAI_API_KEY = originalOpenAiApiKey;
  });

  it("returns a structured copilot response in mock mode", async () => {
    const app = buildApp();

    try {
      const response = await app.inject({
        method: "POST",
        url: "/api/ai/copilot",
        payload: {
          projectProfile: {
            environmentType: "production",
            availability: "high",
            drRequirement: "warm-standby",
            backupExpectation: "daily",
            costSensitivity: "medium"
          },
          topologySummary: "Cluster A has one uplink"
        }
      });

      assert.equal(response.statusCode, 200);
      assert.deepEqual(response.json(), {
        summary: "Mock copilot guidance for the current topology.",
        suggestions: [
          {
            title: "Add the missing cluster relationship",
            rationale: "The topology summary suggests the cluster still needs supporting design detail.",
            entityIds: []
          }
        ]
      });
    } finally {
      await app.close();
    }
  });

  it("returns a structured review response in mock mode", async () => {
    const app = buildApp();

    try {
      const response = await app.inject({
        method: "POST",
        url: "/api/ai/review",
        payload: {
          projectProfile: {
            environmentType: "production",
            availability: "high",
            drRequirement: "warm-standby",
            backupExpectation: "daily",
            costSensitivity: "medium"
          },
          topologySummary: "Cluster A has one uplink"
        }
      });

      assert.equal(response.statusCode, 200);
      assert.deepEqual(response.json(), {
        summary: "Mock design review for the current topology.",
        suggestions: [
          {
            title: "Add redundancy to the uplink path",
            rationale: "A single uplink is risky for a production environment with high availability goals.",
            entityIds: []
          }
        ],
        risks: [
          {
            title: "Single uplink path",
            severity: "critical",
            rationale: "The topology summary indicates only one uplink for the cluster.",
            entityIds: []
          }
        ]
      });
    } finally {
      await app.close();
    }
  });

  it("returns validation errors for malformed requests", async () => {
    const app = buildApp();

    try {
      const response = await app.inject({
        method: "POST",
        url: "/api/ai/review",
        payload: {
          projectProfile: {
            environmentType: "production"
          },
          topologySummary: ""
        }
      });

      assert.equal(response.statusCode, 400);
      assert.deepEqual(response.json(), {
        error: "Invalid AI request",
        issues: [
          {
            path: "projectProfile.availability",
            message: "Expected a non-empty string"
          },
          {
            path: "projectProfile.drRequirement",
            message: "Expected a non-empty string"
          },
          {
            path: "projectProfile.backupExpectation",
            message: "Expected a non-empty string"
          },
          {
            path: "projectProfile.costSensitivity",
            message: "Expected a non-empty string"
          },
          {
            path: "topologySummary",
            message: "Expected a non-empty string"
          }
        ]
      });
    } finally {
      await app.close();
    }
  });
});
