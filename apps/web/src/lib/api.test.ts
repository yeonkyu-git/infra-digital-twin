import assert from "node:assert/strict";
import test from "node:test";
import type { ProjectProfile } from "@infra/domain";
import { requestAiCopilot, requestAiReview } from "./api";

const projectProfile: ProjectProfile = {
  environmentType: "production",
  availability: "high",
  drRequirement: "required",
  backupExpectation: "hourly",
  costSensitivity: "balanced"
};

test("posts the copilot request to the ai endpoint", async () => {
  const calls: Array<{ url: string; init?: RequestInit }> = [];

  const response = await requestAiCopilot(
    {
      projectProfile,
      topologySummary: "Two hosts and one datastore"
    },
    async (url, init) => {
      calls.push({ url: String(url), init });
      return {
        ok: true,
        json: async () => ({
          summary: "copilot",
          suggestions: []
        })
      } as Response;
    }
  );

  assert.equal(calls[0]?.url, "/api/ai/copilot");
  assert.equal(calls[0]?.init?.method, "POST");
  assert.match(String(calls[0]?.init?.body), /Two hosts and one datastore/);
  assert.equal(response.summary, "copilot");
});

test("posts the review request to the ai endpoint", async () => {
  const calls: Array<{ url: string; init?: RequestInit }> = [];

  const response = await requestAiReview(
    {
      projectProfile,
      topologySummary: "Two hosts and one datastore"
    },
    async (url, init) => {
      calls.push({ url: String(url), init });
      return {
        ok: true,
        json: async () => ({
          summary: "review",
          suggestions: [],
          risks: []
        })
      } as Response;
    }
  );

  assert.equal(calls[0]?.url, "/api/ai/review");
  assert.equal(calls[0]?.init?.method, "POST");
  assert.equal(response.summary, "review");
});
