import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ProjectProfilePanel } from "./project-profile-panel";

test("renders project profile inputs with the current values", () => {
  const markup = renderToStaticMarkup(
    <ProjectProfilePanel
      profile={{
        environmentType: "production",
        availability: "high",
        drRequirement: "required",
        backupExpectation: "hourly",
        costSensitivity: "balanced"
      }}
      onChange={() => undefined}
    />
  );

  assert.match(markup, /프로젝트 프로필/);
  assert.match(markup, /운영 환경/);
  assert.match(markup, /value="production"/);
  assert.match(markup, /가용성 목표/);
  assert.match(markup, /value="high"/);
  assert.match(markup, /DR 요구사항/);
  assert.match(markup, /백업 주기/);
  assert.match(markup, /비용 민감도/);
});
