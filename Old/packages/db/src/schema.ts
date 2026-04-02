import { randomUUID } from "node:crypto";
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export type JsonObject = Record<string, unknown>;
export type ObjectStatus = "planned" | "drafted" | "approved" | "retired";

const createdAt = () =>
  integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date());

const updatedAt = () =>
  integer("updated_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date());

const idColumn = () => text("id").primaryKey().$defaultFn(() => randomUUID());

export const projectProfiles = sqliteTable(
  "project_profiles",
  {
    id: idColumn(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    workspaceType: text("workspace_type").notNull().$defaultFn(() => "infrastructure-digital-twin"),
    designPhase: text("design_phase").notNull().$defaultFn(() => "design-first"),
    settings: text("settings").notNull().$defaultFn(() => JSON.stringify({})),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    slugIdx: uniqueIndex("project_profiles_slug_idx").on(table.slug)
  })
);

export const canvasDocuments = sqliteTable(
  "canvas_documents",
  {
    id: idColumn(),
    projectProfileId: text("project_profile_id")
      .notNull()
      .references(() => projectProfiles.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    canvasType: text("canvas_type").notNull().$defaultFn(() => "design-canvas"),
    documentData: text("document_data").notNull().$defaultFn(() => JSON.stringify({})),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    projectProfileIdx: index("canvas_documents_project_profile_idx").on(table.projectProfileId)
  })
);

export const entities = sqliteTable(
  "entities",
  {
    id: idColumn(),
    projectProfileId: text("project_profile_id")
      .notNull()
      .references(() => projectProfiles.id, { onDelete: "cascade" }),
    canvasDocumentId: text("canvas_document_id")
      .notNull()
      .references(() => canvasDocuments.id, { onDelete: "cascade" }),
    category: text("category").notNull(),
    subtype: text("subtype").notNull(),
    role: text("role"),
    name: text("name").notNull(),
    description: text("description"),
    parentId: text("parent_id"),
    properties: text("properties").notNull().$defaultFn(() => JSON.stringify({})),
    status: text("status").$type<ObjectStatus>().notNull().$defaultFn(() => "planned"),
    tags: text("tags").notNull().$defaultFn(() => JSON.stringify([])),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    canvasDocumentIdx: index("entities_canvas_document_idx").on(table.canvasDocumentId),
    projectProfileIdx: index("entities_project_profile_idx").on(table.projectProfileId),
    categoryIdx: index("entities_category_idx").on(table.category),
    subtypeIdx: index("entities_subtype_idx").on(table.subtype),
    parentIdx: index("entities_parent_idx").on(table.parentId)
  })
);

export const relationships = sqliteTable(
  "relationships",
  {
    id: idColumn(),
    projectProfileId: text("project_profile_id")
      .notNull()
      .references(() => projectProfiles.id, { onDelete: "cascade" }),
    canvasDocumentId: text("canvas_document_id")
      .notNull()
      .references(() => canvasDocuments.id, { onDelete: "cascade" }),
    sourceEntityId: text("source_entity_id")
      .notNull()
      .references(() => entities.id, { onDelete: "cascade" }),
    targetEntityId: text("target_entity_id")
      .notNull()
      .references(() => entities.id, { onDelete: "cascade" }),
    relationshipType: text("relationship_type").notNull(),
    attributes: text("attributes").notNull().$defaultFn(() => JSON.stringify({})),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    canvasDocumentIdx: index("relationships_canvas_document_idx").on(table.canvasDocumentId),
    projectProfileIdx: index("relationships_project_profile_idx").on(table.projectProfileId),
    sourceEntityIdx: index("relationships_source_entity_idx").on(table.sourceEntityId),
    targetEntityIdx: index("relationships_target_entity_idx").on(table.targetEntityId)
  })
);

export const schema = {
  canvasDocuments,
  entities,
  projectProfiles,
  relationships
} as const;
