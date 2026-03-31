import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AiCopilotPanel } from "./copilot-panel";

test("renders design suggestions returned by the api", () => {
  const markup = renderToStaticMarkup(
    <AiCopilotPanel
      projectProfile={{
        environmentType: "production",
        availability: "high",
        drRequirement: "required",
        backupExpectation: "hourly",
        costSensitivity: "balanced"
      }}
      topologySummary="Two ESXi hosts are present"
      result={{
        summary: "Mock copilot guidance",
        suggestions: [
          {
            title: "Create a cluster",
            rationale: "Two ESXi hosts are present",
            entityIds: ["server-1", "server-2"]
          }
        ]
      }}
      onRequestSuggestions={() => undefined}
    />
  );

  assert.match(markup, /AI 권고/);
  assert.match(markup, /권고 생성/);
  assert.match(markup, /Create a cluster/);
  assert.match(markup, /Two ESXi hosts are present/);
});
