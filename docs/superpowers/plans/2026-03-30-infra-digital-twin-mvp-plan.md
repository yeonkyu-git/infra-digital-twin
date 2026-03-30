# Infra Digital Twin MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first working MVP of a canvas-based infrastructure digital twin platform for SimpliVity and VMware design, with logical zones, physical and virtual topology, backup design objects, and AI-assisted design review.

**Architecture:** Use a TypeScript monorepo with a React frontend for the canvas dashboard, a Fastify API for ontology-backed domain objects and AI endpoints, and a shared package for domain types and validation schemas. Start with local JSON-backed persistence behind repository interfaces so the MVP can move quickly without committing to a production database too early.

**Tech Stack:** `pnpm`, `TypeScript`, `Vite`, `React`, `React Flow`, `Zustand`, `Fastify`, `Vitest`, `Testing Library`, `Zod`, `OpenAI API`

---

## Scope Guard

This plan covers one coherent MVP, not the full long-term platform. It intentionally excludes:

- runtime sync with real SimpliVity or VMware environments
- direct infrastructure actions from the dashboard
- external SAN or NAS modeling
- multi-user collaboration
- production-grade auth and RBAC

## Planned Repository Structure

### Root

- Create: `package.json`
- Create: `pnpm-workspace.yaml`
- Create: `tsconfig.base.json`
- Create: `.gitignore`
- Create: `README.md`

### Shared Domain Package

- Create: `packages/domain/package.json`
- Create: `packages/domain/tsconfig.json`
- Create: `packages/domain/src/index.ts`
- Create: `packages/domain/src/entities.ts`
- Create: `packages/domain/src/relationships.ts`
- Create: `packages/domain/src/schemas.ts`
- Create: `packages/domain/src/factories.ts`
- Create: `packages/domain/src/risk-context.ts`
- Test: `packages/domain/src/entities.test.ts`
- Test: `packages/domain/src/schemas.test.ts`

### API App

- Create: `apps/api/package.json`
- Create: `apps/api/tsconfig.json`
- Create: `apps/api/src/server.ts`
- Create: `apps/api/src/app.ts`
- Create: `apps/api/src/routes/health.ts`
- Create: `apps/api/src/routes/canvas.ts`
- Create: `apps/api/src/routes/ai.ts`
- Create: `apps/api/src/modules/canvas/canvas-service.ts`
- Create: `apps/api/src/modules/canvas/canvas-repository.ts`
- Create: `apps/api/src/modules/canvas/file-canvas-repository.ts`
- Create: `apps/api/src/modules/ai/ai-service.ts`
- Create: `apps/api/src/modules/ai/prompt-builder.ts`
- Create: `apps/api/src/modules/validation/topology-validator.ts`
- Create: `apps/api/src/data/canvases/.gitkeep`
- Test: `apps/api/src/routes/health.test.ts`
- Test: `apps/api/src/routes/canvas.test.ts`
- Test: `apps/api/src/routes/ai.test.ts`
- Test: `apps/api/src/modules/validation/topology-validator.test.ts`

### Web App

- Create: `apps/web/package.json`
- Create: `apps/web/tsconfig.json`
- Create: `apps/web/vite.config.ts`
- Create: `apps/web/index.html`
- Create: `apps/web/src/main.tsx`
- Create: `apps/web/src/App.tsx`
- Create: `apps/web/src/app-shell.tsx`
- Create: `apps/web/src/styles.css`
- Create: `apps/web/src/lib/api.ts`
- Create: `apps/web/src/store/canvas-store.ts`
- Create: `apps/web/src/store/selection-store.ts`
- Create: `apps/web/src/features/canvas/topology-canvas.tsx`
- Create: `apps/web/src/features/canvas/node-renderers/zone-node.tsx`
- Create: `apps/web/src/features/canvas/node-renderers/platform-node.tsx`
- Create: `apps/web/src/features/canvas/node-renderers/server-node.tsx`
- Create: `apps/web/src/features/canvas/node-renderers/network-node.tsx`
- Create: `apps/web/src/features/canvas/node-renderers/cluster-node.tsx`
- Create: `apps/web/src/features/canvas/node-renderers/datastore-node.tsx`
- Create: `apps/web/src/features/canvas/node-renderers/vm-node.tsx`
- Create: `apps/web/src/features/palette/palette-panel.tsx`
- Create: `apps/web/src/features/inspector/inspector-panel.tsx`
- Create: `apps/web/src/features/layers/layer-toolbar.tsx`
- Create: `apps/web/src/features/ai/copilot-panel.tsx`
- Create: `apps/web/src/features/risks/risk-panel.tsx`
- Create: `apps/web/src/features/project-profile/project-profile-panel.tsx`
- Test: `apps/web/src/store/canvas-store.test.ts`
- Test: `apps/web/src/features/canvas/topology-canvas.test.tsx`
- Test: `apps/web/src/features/inspector/inspector-panel.test.tsx`
- Test: `apps/web/src/features/ai/copilot-panel.test.tsx`

## Delivery Strategy

Build vertically. Each task should leave the repo in a working, testable state. Do not build all frontend first or all backend first.

## Task 1: Bootstrap the Monorepo

**Files:**
- Create: `package.json`
- Create: `pnpm-workspace.yaml`
- Create: `tsconfig.base.json`
- Create: `.gitignore`
- Create: `README.md`

- [ ] **Step 1: Write the failing workspace smoke test**

Create `package.json` scripts that reference test commands before the apps exist so the first `pnpm test` fails.

```json
{
  "name": "infra-digital-twin",
  "private": true,
  "scripts": {
    "test": "pnpm -r test"
  }
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test`
Expected: FAIL because workspace packages and tests do not exist yet.

- [ ] **Step 3: Write minimal workspace setup**

Create the workspace files with this shape:

```yaml
# pnpm-workspace.yaml
packages:
  - "apps/*"
  - "packages/*"
```

```json
// tsconfig.base.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "resolveJsonModule": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  }
}
```

- [ ] **Step 4: Run workspace install and smoke test**

Run: `pnpm install`
Expected: PASS with lockfile created and no workspace errors.

- [ ] **Step 5: Commit**

```bash
git add package.json pnpm-workspace.yaml tsconfig.base.json .gitignore README.md pnpm-lock.yaml
git commit -m "chore: bootstrap monorepo workspace"
```

## Task 2: Implement the Shared Domain Model

**Files:**
- Create: `packages/domain/package.json`
- Create: `packages/domain/tsconfig.json`
- Create: `packages/domain/src/index.ts`
- Create: `packages/domain/src/entities.ts`
- Create: `packages/domain/src/relationships.ts`
- Create: `packages/domain/src/schemas.ts`
- Create: `packages/domain/src/factories.ts`
- Create: `packages/domain/src/risk-context.ts`
- Test: `packages/domain/src/entities.test.ts`
- Test: `packages/domain/src/schemas.test.ts`

- [ ] **Step 1: Write the failing entity tests**

```ts
import { describe, expect, it } from "vitest";
import { createPhysicalServer, createZone } from "./factories";

describe("domain factories", () => {
  it("creates a zone entity with logical-purpose metadata", () => {
    const zone = createZone({ name: "Production" });
    expect(zone.type).toBe("Zone");
    expect(zone.attributes.purpose).toBe("Production");
  });

  it("creates an ESXi-capable physical server", () => {
    const server = createPhysicalServer({ name: "esx-01", os: "ESXi" });
    expect(server.type).toBe("PhysicalServer");
    expect(server.attributes.os).toBe("ESXi");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @infra/domain test`
Expected: FAIL because the package and factories do not exist.

- [ ] **Step 3: Implement minimal domain types and schemas**

Define:

- `EntityType` union for all MVP objects
- `DigitalTwinEntity` interface with `id`, `type`, `name`, `attributes`
- `DigitalTwinRelationship` interface with `from`, `to`, `type`
- Zod schemas for entities, relationships, project profile, AI review request

Example:

```ts
export type EntityType =
  | "Zone"
  | "Platform"
  | "PhysicalServer"
  | "ESXiHost"
  | "VMwareCluster"
  | "Datastore"
  | "PhysicalSwitch"
  | "PhysicalPort"
  | "VirtualSwitch"
  | "PortGroup"
  | "VM"
  | "BackupPolicy"
  | "RecoveryPoint";
```

- [ ] **Step 4: Add schema validation tests**

```ts
import { entitySchema } from "./schemas";

it("rejects unknown entity types", () => {
  const result = entitySchema.safeParse({
    id: "x",
    type: "Unknown",
    name: "bad",
    attributes: {}
  });

  expect(result.success).toBe(false);
});
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `pnpm --filter @infra/domain test`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add packages/domain
git commit -m "feat: add shared digital twin domain model"
```

## Task 3: Stand Up the API Skeleton

**Files:**
- Create: `apps/api/package.json`
- Create: `apps/api/tsconfig.json`
- Create: `apps/api/src/server.ts`
- Create: `apps/api/src/app.ts`
- Create: `apps/api/src/routes/health.ts`
- Test: `apps/api/src/routes/health.test.ts`

- [ ] **Step 1: Write the failing API health test**

```ts
import { buildApp } from "../app";

it("returns ok from the health endpoint", async () => {
  const app = buildApp();
  const response = await app.inject({ method: "GET", url: "/health" });
  expect(response.statusCode).toBe(200);
  expect(response.json()).toEqual({ ok: true });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @infra/api test -- health.test.ts`
Expected: FAIL because the API app does not exist.

- [ ] **Step 3: Implement the minimal Fastify app**

Use this shape:

```ts
export function buildApp() {
  const app = Fastify();
  app.register(healthRoutes);
  return app;
}
```

```ts
app.get("/health", async () => ({ ok: true }));
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `pnpm --filter @infra/api test -- health.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/api
git commit -m "feat: add api app skeleton"
```

## Task 4: Implement Canvas Persistence and Topology Validation

**Files:**
- Create: `apps/api/src/routes/canvas.ts`
- Create: `apps/api/src/modules/canvas/canvas-service.ts`
- Create: `apps/api/src/modules/canvas/canvas-repository.ts`
- Create: `apps/api/src/modules/canvas/file-canvas-repository.ts`
- Create: `apps/api/src/modules/validation/topology-validator.ts`
- Create: `apps/api/src/data/canvases/.gitkeep`
- Test: `apps/api/src/routes/canvas.test.ts`
- Test: `apps/api/src/modules/validation/topology-validator.test.ts`

- [ ] **Step 1: Write the failing validation tests**

```ts
import { validateTopology } from "./topology-validator";

it("flags a cluster without a datastore", () => {
  const result = validateTopology({
    entities: [{ id: "cluster-1", type: "VMwareCluster", name: "cluster-1", attributes: {} }],
    relationships: []
  });

  expect(result.issues).toContainEqual(
    expect.objectContaining({ code: "CLUSTER_DATASTORE_MISSING" })
  );
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @infra/api test -- topology-validator.test.ts`
Expected: FAIL because the validator is missing.

- [ ] **Step 3: Implement file-backed canvas save and load**

Expose endpoints:

- `GET /api/canvas/:id`
- `PUT /api/canvas/:id`
- `POST /api/canvas/:id/validate`

Persist JSON under:

- `apps/api/src/data/canvases/<canvas-id>.json`

Validation output shape:

```ts
type ValidationIssue = {
  code: string;
  severity: "info" | "warning" | "critical";
  message: string;
  entityIds: string[];
};
```

- [ ] **Step 4: Implement deterministic MVP checks**

Include only obvious checks:

- cluster without datastore
- VM without port group
- ESXi host without physical uplink
- missing backup policy on VM

- [ ] **Step 5: Run tests to verify they pass**

Run: `pnpm --filter @infra/api test -- canvas.test.ts topology-validator.test.ts`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add apps/api
git commit -m "feat: add canvas persistence and topology validation"
```

## Task 5: Build the AI Review and Copilot API

**Files:**
- Create: `apps/api/src/routes/ai.ts`
- Create: `apps/api/src/modules/ai/ai-service.ts`
- Create: `apps/api/src/modules/ai/prompt-builder.ts`
- Test: `apps/api/src/routes/ai.test.ts`

- [ ] **Step 1: Write the failing prompt-builder test**

```ts
import { buildRiskReviewPrompt } from "./prompt-builder";

it("includes project profile and topology summary in the review prompt", () => {
  const prompt = buildRiskReviewPrompt({
    projectProfile: { availability: "high", environmentType: "production" },
    topologySummary: "Cluster A has one uplink"
  });

  expect(prompt).toContain("availability: high");
  expect(prompt).toContain("Cluster A has one uplink");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @infra/api test -- ai.test.ts`
Expected: FAIL because AI modules do not exist.

- [ ] **Step 3: Implement AI endpoints behind a provider interface**

Endpoints:

- `POST /api/ai/copilot`
- `POST /api/ai/review`

Requirements:

- build prompts from topology plus project profile
- return structured JSON
- support local mock mode when `OPENAI_API_KEY` is missing

Response shape:

```ts
type AiReviewResponse = {
  summary: string;
  suggestions: Array<{ title: string; rationale: string; entityIds: string[] }>;
  risks: Array<{ title: string; severity: "warning" | "critical"; rationale: string; entityIds: string[] }>;
};
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `pnpm --filter @infra/api test -- ai.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/api
git commit -m "feat: add ai copilot and review api"
```

## Task 6: Bootstrap the Web App Shell

**Files:**
- Create: `apps/web/package.json`
- Create: `apps/web/tsconfig.json`
- Create: `apps/web/vite.config.ts`
- Create: `apps/web/index.html`
- Create: `apps/web/src/main.tsx`
- Create: `apps/web/src/App.tsx`
- Create: `apps/web/src/app-shell.tsx`
- Create: `apps/web/src/styles.css`

- [ ] **Step 1: Write the failing shell render test**

```tsx
import { render, screen } from "@testing-library/react";
import App from "./App";

it("renders the topology workspace shell", () => {
  render(<App />);
  expect(screen.getByText("Infra Digital Twin")).toBeInTheDocument();
  expect(screen.getByText("Topology Canvas")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @infra/web test -- App`
Expected: FAIL because the web app does not exist.

- [ ] **Step 3: Implement the minimal shell**

The initial shell should render:

- a header
- a left palette area
- a central canvas area
- a right inspector area

Keep visual styling intentional but minimal. No placeholder lorem ipsum.

- [ ] **Step 4: Run tests to verify they pass**

Run: `pnpm --filter @infra/web test -- App`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web
git commit -m "feat: add web app shell"
```

## Task 7: Implement the Topology Canvas and Stores

**Files:**
- Create: `apps/web/src/lib/api.ts`
- Create: `apps/web/src/store/canvas-store.ts`
- Create: `apps/web/src/store/selection-store.ts`
- Create: `apps/web/src/features/canvas/topology-canvas.tsx`
- Create: `apps/web/src/features/canvas/node-renderers/zone-node.tsx`
- Create: `apps/web/src/features/canvas/node-renderers/platform-node.tsx`
- Create: `apps/web/src/features/canvas/node-renderers/server-node.tsx`
- Create: `apps/web/src/features/canvas/node-renderers/network-node.tsx`
- Create: `apps/web/src/features/canvas/node-renderers/cluster-node.tsx`
- Create: `apps/web/src/features/canvas/node-renderers/datastore-node.tsx`
- Create: `apps/web/src/features/canvas/node-renderers/vm-node.tsx`
- Test: `apps/web/src/store/canvas-store.test.ts`
- Test: `apps/web/src/features/canvas/topology-canvas.test.tsx`

- [ ] **Step 1: Write the failing canvas store test**

```ts
import { useCanvasStore } from "./canvas-store";

it("adds a server node to the current canvas", () => {
  useCanvasStore.getState().addNode({
    id: "server-1",
    type: "PhysicalServer",
    name: "esx-01"
  });

  expect(useCanvasStore.getState().nodes).toHaveLength(1);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @infra/web test -- canvas-store`
Expected: FAIL because the store does not exist.

- [ ] **Step 3: Implement canvas state and React Flow rendering**

Capabilities for MVP:

- render nodes by entity type
- render edges
- add nodes from the palette
- select a node
- persist and reload the current canvas

The store should hold:

- `nodes`
- `edges`
- `projectProfile`
- `activeLayers`
- `selectedEntityId`

- [ ] **Step 4: Run tests to verify they pass**

Run: `pnpm --filter @infra/web test -- canvas-store topology-canvas`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web
git commit -m "feat: add topology canvas and state stores"
```

## Task 8: Implement the Palette and Inspector Flow

**Files:**
- Create: `apps/web/src/features/palette/palette-panel.tsx`
- Create: `apps/web/src/features/inspector/inspector-panel.tsx`
- Create: `apps/web/src/features/layers/layer-toolbar.tsx`
- Test: `apps/web/src/features/inspector/inspector-panel.test.tsx`

- [ ] **Step 1: Write the failing inspector test**

```tsx
import { render, screen } from "@testing-library/react";
import { InspectorPanel } from "./inspector-panel";

it("shows selected server attributes", () => {
  render(<InspectorPanel selectedEntity={{
    id: "server-1",
    type: "PhysicalServer",
    name: "esx-01",
    attributes: { os: "ESXi" }
  }} />);

  expect(screen.getByText("esx-01")).toBeInTheDocument();
  expect(screen.getByText("ESXi")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @infra/web test -- inspector-panel`
Expected: FAIL because the panel does not exist.

- [ ] **Step 3: Implement object creation and editing flow**

MVP palette items:

- Zone
- Platform
- Physical Server
- Physical Switch
- VMware Cluster
- Datastore
- VM
- Backup Policy

Inspector requirements:

- edit entity name
- edit type-specific attributes
- show connected relationships
- show active layer badges

- [ ] **Step 4: Run tests to verify they pass**

Run: `pnpm --filter @infra/web test -- inspector-panel`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web
git commit -m "feat: add palette and inspector flow"
```

## Task 9: Implement Project Profile, AI Copilot, and Risk Review Panels

**Files:**
- Create: `apps/web/src/features/project-profile/project-profile-panel.tsx`
- Create: `apps/web/src/features/ai/copilot-panel.tsx`
- Create: `apps/web/src/features/risks/risk-panel.tsx`
- Modify: `apps/web/src/lib/api.ts`
- Modify: `apps/web/src/App.tsx`
- Test: `apps/web/src/features/ai/copilot-panel.test.tsx`

- [ ] **Step 1: Write the failing copilot panel test**

```tsx
import { render, screen } from "@testing-library/react";
import { CopilotPanel } from "./copilot-panel";

it("renders design suggestions returned by the api", async () => {
  render(<CopilotPanel suggestions={[
    { title: "Create a cluster", rationale: "Two ESXi hosts are present" }
  ]} />);

  expect(await screen.findByText("Create a cluster")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @infra/web test -- copilot-panel`
Expected: FAIL because the panel does not exist.

- [ ] **Step 3: Implement AI-facing UX**

Project profile inputs for MVP:

- environment type
- availability target
- DR requirement
- backup expectation
- cost sensitivity

Copilot panel requirements:

- request suggestions from `/api/ai/copilot`
- show actionable next steps
- allow apply-to-canvas actions for simple suggestions

Risk panel requirements:

- display deterministic validation issues
- display AI review items from `/api/ai/review`
- separate warnings from critical findings

- [ ] **Step 4: Run tests to verify they pass**

Run: `pnpm --filter @infra/web test -- copilot-panel`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web
git commit -m "feat: add project profile and ai review panels"
```

## Task 10: Connect the End-to-End MVP and Add Smoke Coverage

**Files:**
- Modify: `apps/api/src/app.ts`
- Modify: `apps/web/src/App.tsx`
- Create: `apps/web/src/app-shell.test.tsx`
- Modify: `README.md`

- [ ] **Step 1: Write the failing app-shell integration test**

```tsx
import { render, screen } from "@testing-library/react";
import App from "./App";

it("shows canvas, inspector, and ai panels together", () => {
  render(<App />);
  expect(screen.getByText("Topology Canvas")).toBeInTheDocument();
  expect(screen.getByText("Inspector")).toBeInTheDocument();
  expect(screen.getByText("AI Copilot")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @infra/web test -- app-shell`
Expected: FAIL until the final composition is wired together.

- [ ] **Step 3: Wire the apps together and document local startup**

Required README commands:

```bash
pnpm install
pnpm --filter @infra/api dev
pnpm --filter @infra/web dev
```

Include:

- environment variables
- mock AI mode behavior
- where canvas JSON files are stored

- [ ] **Step 4: Run full verification**

Run: `pnpm test`
Expected: PASS

Run: `pnpm --filter @infra/api test`
Expected: PASS

Run: `pnpm --filter @infra/web test`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add README.md apps/api apps/web
git commit -m "feat: deliver first digital twin mvp slice"
```

## Verification Checklist

- `pnpm install`
- `pnpm test`
- `pnpm --filter @infra/api test`
- `pnpm --filter @infra/web test`
- manually verify creating a zone, server, cluster, datastore, VM, and backup policy on the canvas
- manually verify saving and loading a canvas
- manually verify AI mock mode without `OPENAI_API_KEY`

## Risks to Watch During Implementation

- do not overbuild persistence before the MVP interaction loop works
- keep deterministic validation rules narrow and obvious
- do not let AI output mutate the canvas without explicit user action
- keep physical and virtual network views traceable from day one
- avoid coupling React Flow node rendering too tightly to API payload shape

## Handoff Notes

- Prefer one canvas per platform in MVP
- Use mock AI mode by default until real API integration is stable
- Keep the domain package authoritative for entity and relationship types
- If the canvas model starts growing too broad, split node rendering by entity family rather than adding conditional logic to one large renderer
