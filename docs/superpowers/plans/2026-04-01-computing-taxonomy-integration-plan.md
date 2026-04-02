# Computing Taxonomy Integration Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apply the computing taxonomy instruction to the current infra canvas by replacing the existing compute object slice with `bare-metal-server`, `virtualization-host`, and `container-host`, and add supporting data-model documentation artifacts.

**Architecture:** Keep the current lightweight `frontend + backend + SQLite JSON blob` application structure, but update the schema-driven catalogs and validators so the UI and API use the new computing taxonomy consistently. Add a separate documentation artifact for the relational data model and PostgreSQL DDL draft described by the instruction file without forcing the running app to migrate to PostgreSQL yet.

**Tech Stack:** modular browser JavaScript, Node HTTP server, SQLite JSON storage, Markdown documentation

---

### Task 1: Replace Current Compute Catalog Types

**Files:**
- Modify: `frontend/src/catalog/object-catalog.js`
- Modify: `frontend/src/config/object-registry.js`
- Modify: `backend/src/modules/catalog/object-catalog.js`
- Modify: `backend/src/modules/validation/object-validator.test.js`

- [ ] Replace current compute types with `bare-metal-server`, `virtualization-host`, `container-host`.
- [ ] Define explicit field schemas for each type from the instruction.
- [ ] Keep network/storage equipment types untouched.
- [ ] Update labels, defaults, inspector schema, and validation requirements.

### Task 2: Preserve Legacy Compatibility

**Files:**
- Modify: `frontend/src/config/object-registry.js`
- Modify: `backend/src/modules/canvas/normalizer.js`
- Modify: `backend/src/modules/canvas/normalizer.test.js`

- [ ] Map old `physical-server` payloads to `bare-metal-server`.
- [ ] Map old `hypervisor-appliance` payloads to `virtualization-host`.
- [ ] Keep old saved canvas payloads loadable without breaking the UI.

### Task 3: Update Canvas Sample and Inspector Semantics

**Files:**
- Modify: `frontend/src/ui/render.js`
- Modify: `frontend/src/ui/inspector-fields.js`
- Modify: `frontend/src/app.js`

- [ ] Ensure selected compute nodes show correct new type labels and summaries.
- [ ] Keep cable UX and multi-selection behavior intact.
- [ ] Verify inspector field editing still works for repeatable IPs and new compute schemas.

### Task 4: Add Relational Modeling Artifact From Instruction

**Files:**
- Create: `docs/superpowers/object/2026-04-01-computing-taxonomy-data-model.md`

- [ ] Write the recommended relational table structure:
  `objects`, `computing_nodes`, `bare_metal_server_details`, `virtualization_host_details`, `container_host_details`, `object_relationships`.
- [ ] Include column suggestions, PK/FK guidance, enums/lookups, and rationale.
- [ ] Include PostgreSQL DDL draft and sample inserts for 3 compute types.
- [ ] Clearly state that this is a target data model artifact, not the currently-running persistence layer.

### Task 5: Verify

**Files:**
- Modify only if defects are found

- [ ] Run:
  - `node --test frontend/src/lib/selection.test.js frontend/src/ui/library.test.js backend/src/modules/canvas/edge-normalizer.test.js backend/src/modules/canvas/normalizer.test.js backend/src/modules/canvas/normalizer-edges.test.js backend/src/modules/validation/object-validator.test.js backend/src/modules/validation/edge-validator.test.js`
  - `node --check frontend/src/app.js`
  - `node --check frontend/src/ui/render.js`
  - `node --check frontend/src/config/object-registry.js`
  - `node --check backend/src/server.js`
- [ ] Restart local server and verify `/health` and `/api/canvas`.
