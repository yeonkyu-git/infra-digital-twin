import { DatabaseSync } from "node:sqlite";
import { drizzle } from "drizzle-orm/sqlite-proxy";
import * as schema from "./schema.ts";

type SqliteDatabase = DatabaseSync;

export type Db = ReturnType<typeof createDatabase>;

export function openSqliteDatabase(filename = ":memory:"): SqliteDatabase {
  const database = new DatabaseSync(filename);
  database.exec("PRAGMA foreign_keys = ON;");
  return database;
}

export function initializeDatabase(database: SqliteDatabase) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS project_profiles (
      id TEXT PRIMARY KEY NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT,
      workspace_type TEXT NOT NULL DEFAULT 'infrastructure-digital-twin',
      design_phase TEXT NOT NULL DEFAULT 'design-first',
      settings TEXT NOT NULL DEFAULT '{}',
      created_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000),
      updated_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
    );

    CREATE TABLE IF NOT EXISTS canvas_documents (
      id TEXT PRIMARY KEY NOT NULL,
      project_profile_id TEXT NOT NULL REFERENCES project_profiles(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      canvas_type TEXT NOT NULL DEFAULT 'design-canvas',
      document_data TEXT NOT NULL DEFAULT '{}',
      created_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000),
      updated_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
    );

    CREATE TABLE IF NOT EXISTS entities (
      id TEXT PRIMARY KEY NOT NULL,
      project_profile_id TEXT NOT NULL REFERENCES project_profiles(id) ON DELETE CASCADE,
      canvas_document_id TEXT NOT NULL REFERENCES canvas_documents(id) ON DELETE CASCADE,
      category TEXT NOT NULL,
      subtype TEXT NOT NULL,
      role TEXT,
      name TEXT NOT NULL,
      description TEXT,
      parent_id TEXT REFERENCES entities(id) ON DELETE SET NULL,
      properties TEXT NOT NULL DEFAULT '{}',
      status TEXT NOT NULL DEFAULT 'planned',
      tags TEXT NOT NULL DEFAULT '[]',
      created_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000),
      updated_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
    );

    CREATE TABLE IF NOT EXISTS relationships (
      id TEXT PRIMARY KEY NOT NULL,
      project_profile_id TEXT NOT NULL REFERENCES project_profiles(id) ON DELETE CASCADE,
      canvas_document_id TEXT NOT NULL REFERENCES canvas_documents(id) ON DELETE CASCADE,
      source_entity_id TEXT NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
      target_entity_id TEXT NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
      relationship_type TEXT NOT NULL,
      attributes TEXT NOT NULL DEFAULT '{}',
      created_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000),
      updated_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
    );

    CREATE INDEX IF NOT EXISTS canvas_documents_project_profile_idx
      ON canvas_documents(project_profile_id);
    CREATE INDEX IF NOT EXISTS entities_canvas_document_idx
      ON entities(canvas_document_id);
    CREATE INDEX IF NOT EXISTS entities_project_profile_idx
      ON entities(project_profile_id);
    CREATE INDEX IF NOT EXISTS entities_category_idx
      ON entities(category);
    CREATE INDEX IF NOT EXISTS entities_subtype_idx
      ON entities(subtype);
    CREATE INDEX IF NOT EXISTS entities_parent_idx
      ON entities(parent_id);
    CREATE INDEX IF NOT EXISTS relationships_canvas_document_idx
      ON relationships(canvas_document_id);
    CREATE INDEX IF NOT EXISTS relationships_project_profile_idx
      ON relationships(project_profile_id);
    CREATE INDEX IF NOT EXISTS relationships_source_entity_idx
      ON relationships(source_entity_id);
    CREATE INDEX IF NOT EXISTS relationships_target_entity_idx
      ON relationships(target_entity_id);
  `);
}

export function createDatabase(filename = ":memory:") {
  const sqlite = openSqliteDatabase(filename);
  initializeDatabase(sqlite);
  return drizzle(async (sql, params, method) => {
    const statement = sqlite.prepare(sql);
    statement.setReturnArrays(true);

    if (method === "run") {
      statement.run(...params);
      return { rows: [] };
    }

    if (method === "values") {
      return { rows: statement.all(...params) as any[] };
    }

    if (method === "get") {
      const row = statement.get(...params) as any[] | undefined;
      return { rows: (row ?? []) as any[] };
    }

    return { rows: statement.all(...params) as any[] };
  }, { schema });
}
