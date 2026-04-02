const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const rootDir = path.resolve(__dirname, "..", "..");
const dbDir = path.join(rootDir, "db");
const dbPath = path.join(dbDir, "app.sqlite");
const schemaPath = path.join(dbDir, "schema.sql");

function ensureDatabase() {
  fs.mkdirSync(dbDir, { recursive: true });
  const db = new DatabaseSync(dbPath);
  const schema = fs.readFileSync(schemaPath, "utf8");
  db.exec(schema);

  const now = new Date().toISOString();
  const existing = db.prepare("SELECT id FROM canvas WHERE id = 1").get();
  if (!existing) {
    db.prepare("INSERT INTO canvas (id, payload, updated_at) VALUES (1, ?, ?)").run(
      JSON.stringify({ objects: [] }),
      now
    );
  }

  return db;
}

function readCanvas(db) {
  const row = db.prepare("SELECT payload FROM canvas WHERE id = 1").get();
  if (!row) {
    return { objects: [] };
  }

  return JSON.parse(row.payload);
}

function writeCanvas(db, canvas) {
  const now = new Date().toISOString();
  const payload = JSON.stringify(canvas);

  db.prepare("UPDATE canvas SET payload = ?, updated_at = ? WHERE id = 1").run(payload, now);

  return {
    ...canvas,
    updatedAt: now
  };
}

module.exports = {
  ensureDatabase,
  readCanvas,
  writeCanvas
};
