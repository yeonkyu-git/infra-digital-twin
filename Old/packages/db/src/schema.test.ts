import assert from "node:assert/strict";
import test from "node:test";
import { getTableName } from "drizzle-orm";
import { canvasDocuments, entities, projectProfiles, relationships } from "./schema.ts";

test("exports the project profile table", () => {
  assert.equal(getTableName(projectProfiles), "project_profiles");
});

test("exports the document table", () => {
  assert.equal(getTableName(canvasDocuments), "canvas_documents");
});

test("exports the entity table", () => {
  assert.equal(getTableName(entities), "entities");
});

test("exports the relationship table", () => {
  assert.equal(getTableName(relationships), "relationships");
});
