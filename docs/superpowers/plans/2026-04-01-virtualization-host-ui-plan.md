# Virtualization Host UI Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add progressive-disclosure UX for `virtualization-host` so the main canvas stays equipment-centric while virtualization internals are explored through the inspector and an internal topology view.

**Architecture:** Keep the current modular browser-JS app. The main canvas continues to render only primary equipment nodes. `virtualization-host` gets compact summary badges on the node, richer grouped inspector sections, and an internal topology overlay that starts with summary groups and drills down into detailed lists only when requested.

**Tech Stack:** static HTML, modular browser JavaScript, CSS, Node HTTP server, SQLite JSON payload

---

### Task 1: Add Virtualization Host Summary Metadata

**Files:**
- Modify: `frontend/src/catalog/object-catalog.js`
- Modify: `frontend/src/config/object-registry.js`
- Modify: `backend/src/modules/catalog/object-catalog.js`
- Modify: `backend/src/modules/canvas/normalizer.js`

- [ ] Add virtualization summary fields needed for UI:
  `vmCount`, `poweredOnVmCount`, `templateCount`, `datastoreCount`, `vSwitchCount`, `portGroupCount`, `datastoreTypeSummary`, `totalCapacityTb`, `freeCapacityTb`, `uplinkSummary`, `physicalUplinkMappingSummary`.
- [ ] Keep these inside `virtualization-host` metadata.
- [ ] Do not introduce VM/datastore/vSwitch as top-level canvas objects.

### Task 2: Add Virtualization Node Badges

**Files:**
- Modify: `frontend/src/ui/render.js`
- Modify: `frontend/styles.css`
- Test: create focused render helper test if needed

- [ ] Show compact badges on `virtualization-host` nodes only.
- [ ] Badge content:
  `VM n`, `DS n`, `vSW n`.
- [ ] Keep all other equipment nodes visually simpler.

### Task 3: Restructure Inspector for Virtualization Host

**Files:**
- Modify: `frontend/src/ui/inspector-fields.js`
- Modify: `frontend/src/ui/render.js`
- Modify: `frontend/src/app.js`

- [ ] Keep current generic inspector for non-virtualization objects.
- [ ] For `virtualization-host`, render grouped sections:
  `Overview`, `Compute`, `Virtual Resources`, `Network`, `Storage`, `Actions`.
- [ ] Add `Open Internal Topology` action.
- [ ] Keep edit fields compact and grouped.

### Task 4: Add Internal Topology Overlay

**Files:**
- Create: `frontend/src/ui/internal-topology.js`
- Modify: `frontend/index.html`
- Modify: `frontend/src/app.js`
- Modify: `frontend/styles.css`

- [ ] Add a secondary internal view as an overlay or sub-canvas.
- [ ] Open it from virtualization inspector action.
- [ ] Level A: summary groups
  `VMs`, `Datastores`, `vSwitches`.
- [ ] Level B: expand to individual lists.
- [ ] Level C: add expert mode toggle placeholder and relationship list view.
- [ ] Do not push internal objects onto the main canvas.

### Task 5: Add Interaction Rules

**Files:**
- Modify: `frontend/src/app.js`
- Modify: `frontend/src/ui/render.js`

- [ ] Single click on `virtualization-host`: open inspector.
- [ ] Double click on `virtualization-host`: open internal topology overlay.
- [ ] Overlay close returns to same main canvas state.
- [ ] Keep cable creation and multi-selection behavior unchanged on the main canvas.

### Task 6: Add Tests and Verify

**Files:**
- Create or modify focused tests for virtualization helpers or render output
- Modify only if defects are found

- [ ] Run:
  - `node --test frontend/src/lib/selection.test.js frontend/src/ui/library.test.js backend/src/modules/canvas/edge-normalizer.test.js backend/src/modules/canvas/normalizer.test.js backend/src/modules/canvas/normalizer-edges.test.js backend/src/modules/validation/object-validator.test.js backend/src/modules/validation/edge-validator.test.js`
  - any new frontend tests added for virtualization rendering/helpers
  - `node --check frontend/src/app.js`
  - `node --check frontend/src/ui/render.js`
  - `node --check frontend/src/ui/internal-topology.js`
  - `node --check frontend/src/ui/inspector-fields.js`
- [ ] Restart local server and verify `/health`.
