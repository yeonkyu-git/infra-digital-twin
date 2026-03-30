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

  assert.match(markup, /Project Profile/);
  assert.match(markup, /Environment Type/);
  assert.match(markup, /value="production"/);
  assert.match(markup, /Availability Target/);
  assert.match(markup, /value="high"/);
  assert.match(markup, /DR Requirement/);
  assert.match(markup, /Backup Expectation/);
  assert.match(markup, /Cost Sensitivity/);
});
