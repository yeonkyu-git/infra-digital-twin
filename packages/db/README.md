# @infra/db

Local SQLite foundation for the digital twin workspace.

This package keeps the database layer small and explicit:

- Drizzle ORM table definitions live in `src/schema.ts`
- SQLite opening and schema bootstrap live in `src/database.ts`
- `src/index.ts` re-exports the public surface

The initial schema covers:

- `project_profiles`
- `canvas_documents`
- `entities`
- `relationships`

JSON-like fields are stored as SQLite text columns with Drizzle JSON typing so the relational core stays clear while the model stays flexible.
