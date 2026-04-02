# Infra TA Catalog Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert the current simplified object canvas into a maintainable, schema-driven infrastructure-TA catalog that supports richer object families without collapsing back into large ad hoc files.

**Architecture:** Keep the static frontend and lightweight Node backend, but move all object-family knowledge into catalog/schema modules. The frontend library and inspector should render from catalog definitions, while the backend validates and stores typed objects based on those same structural rules. Canvas node placement remains separate from domain object payloads.

**Tech Stack:** HTML, Tailwind CDN, modular browser JavaScript, Node HTTP server, SQLite via `node:sqlite`

---

### Task 1: Add Catalog Definition Modules

**Files:**
- Create: `frontend/src/catalog/object-catalog.js`
- Create: `backend/src/modules/catalog/object-catalog.js`
- Modify: `frontend/src/config/object-registry.js`
- Modify: `backend/src/modules/canvas/normalizer.js`

- [ ] Define top-level category groups for the first implementation slice.
- [ ] Add typed object definitions for:
  `physical-server`, `vmware-cluster`, `virtual-machine`, `l2-switch`, `l3-switch`, `l4-switch`, `firewall`, `load-balancer`, `san-array`, `nas-array`, `datastore`, `vlan`.
- [ ] For each definition, include:
  `category`, `type`, `label`, `shortLabel`, `librarySection`, `statusDefault`, and `fieldSchema`.
- [ ] Keep frontend and backend definitions structurally aligned.

### Task 2: Refactor Frontend Library To Render From Catalog

**Files:**
- Modify: `frontend/index.html`
- Modify: `frontend/src/app.js`
- Create: `frontend/src/ui/library.js`

- [ ] Remove hardcoded left-rail object items from HTML.
- [ ] Render the left library from catalog groups.
- [ ] Keep the left library text-only.
- [ ] Support add-by-click now and keep drag-and-drop support optional.

### Task 3: Refactor Inspector To Render From Field Schema

**Files:**
- Modify: `frontend/src/ui/render.js`
- Create: `frontend/src/ui/inspector-fields.js`

- [ ] Move per-type field rendering out of the large render file.
- [ ] Create schema-driven field rendering for text, number, select, and repeatable IP lists.
- [ ] Keep the right-side inspector as a slide-in drawer.
- [ ] Ensure selection clears and drawer closes on empty canvas click.

### Task 4: Refactor Frontend Entry For Better Separation

**Files:**
- Modify: `frontend/src/app.js`
- Create: `frontend/src/state/canvas-state.js`
- Create: `frontend/src/events/canvas-events.js`

- [ ] Move state mutation helpers out of the entry file.
- [ ] Move DOM event binding into focused modules.
- [ ] Keep `frontend/src/app.js` as orchestration only.

### Task 5: Refactor Backend Validation Around Typed Objects

**Files:**
- Modify: `backend/src/modules/canvas/normalizer.js`
- Create: `backend/src/modules/validation/object-validator.js`
- Modify: `backend/src/modules/canvas/service.js`

- [ ] Validate `category`, `type`, `name`, and `domainData/meta` shape against catalog definitions.
- [ ] Normalize legacy server payloads into first-class typed objects.
- [ ] Keep persistence format compatible with current `objects[]` canvas storage.

### Task 6: Add Smoke Tests

**Files:**
- Create: `backend/src/modules/canvas/normalizer.test.js`
- Create: `backend/src/modules/validation/object-validator.test.js`

- [ ] Use Node’s built-in test runner.
- [ ] Cover:
  - valid typed object payload
  - legacy server payload normalization
  - invalid object missing type/name
  - per-type field presence checks for at least one compute, network, and storage object

### Task 7: Verify End-to-End Behavior

**Files:**
- Modify only if defects are found

- [ ] Run:
  - `node --test backend/src/modules/canvas/normalizer.test.js backend/src/modules/validation/object-validator.test.js`
  - `node --check backend/src/server.js`
  - `node --check frontend/src/app.js`
- [ ] Restart the local server.
- [ ] Verify:
  - `/health`
  - `/api/canvas`
  - `/src/app.js`
- [ ] Report actual pass/fail status with evidence only.
