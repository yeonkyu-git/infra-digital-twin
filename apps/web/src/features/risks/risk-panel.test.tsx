import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RiskPanel } from "./risk-panel";

test("renders deterministic issues and AI review findings by severity", () => {
  const markup = renderToStaticMarkup(
    <RiskPanel
      validationIssues={[
        {
          code: "NO_BACKUP_POLICY",
          severity: "critical",
          message: "Cluster is missing a backup policy",
          entityIds: ["cluster-1"]
        },
        {
          code: "UPLINK_REDUNDANCY",
          severity: "warning",
          message: "Host has only one uplink",
          entityIds: ["host-1"]
        }
      ]}
      reviewResult={{
        summary: "AI review summary",
        suggestions: [
          {
            title: "Add datastore redundancy",
            rationale: "The current design is under-provisioned",
            entityIds: ["datastore-1"]
          }
        ],
        risks: [
          {
            title: "Single uplink path",
            severity: "critical",
            rationale: "Production host relies on one physical uplink",
            entityIds: ["host-1"]
          }
        ]
      }}
      onRequestReview={() => undefined}
    />
  );

  assert.match(markup, /리스크 검토/);
  assert.match(markup, /AI 검토/);
  assert.match(markup, /치명적/);
  assert.match(markup, /주의/);
  assert.match(markup, /NO_BACKUP_POLICY/);
  assert.match(markup, /Single uplink path/);
  assert.match(markup, /Add datastore redundancy/);
});
