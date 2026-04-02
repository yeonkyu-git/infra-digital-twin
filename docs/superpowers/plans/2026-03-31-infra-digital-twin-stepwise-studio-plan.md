# Infra Digital Twin Stepwise Studio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current flat object rail with a stepwise navigator, add contextual ESXi sub-design navigation, and make final object types draggable onto a freely movable design canvas.

**Architecture:** Keep the existing React shell, Zustand store, and API contracts, but split the studio UI into focused units: palette taxonomy data, stepwise palette navigator, drag payload helpers, free-placement canvas interactions, and a simplified inspector. The left rail becomes a navigation flow instead of a long catalog. The canvas becomes the primary interaction surface. The right rail stays minimal only when nothing is selected; once a node is selected it must expand with the full section stack for details, attributes, relationships, risks, and AI guidance. ESXi is modeled as a role assigned to a physical server, not as a standalone palette family: the global palette places a server leaf, then contextual palette navigation exposes ESXi-specific `가상화 / 네트워크 / 스토리지 / 워크로드 / 보호` branches only when an ESXi-role server is selected. All work in this plan happens directly in the root `main` workspace at `D:\개인 폴더\DigitalTwinArchitcture`; do not create or use `.worktrees`.

**Tech Stack:** React, TypeScript, Zustand, HTML drag-and-drop, node:test, existing `@infra/domain` package, Vite CSS pipeline

---

## File Structure

### New files to create

- `apps/web/src/features/palette/palette-catalog.ts`
  - Hierarchical data and helpers for the global palette flow `대분류 -> 중분류 -> 문맥 분류 -> 실제 오브젝트`, plus contextual ESXi branches shown only for selected ESXi-role servers.
- `apps/web/src/features/palette/palette-dnd.ts`
  - Shared drag payload helpers so palette leaves and canvas drop handling agree on a single format.
- `apps/web/src/features/palette/palette-stepper.tsx`
  - Stepwise palette view with current level title, back button, and leaf drag handles.
- `apps/web/src/features/palette/palette-stepper.test.tsx`
  - Verifies navigation, back behavior, and leaf-only drag affordances.
- `apps/web/src/features/canvas/canvas-drop-target.ts`
  - Coordinate helpers for converting browser drop and drag positions into canvas positions.

### Existing files to modify

- `apps/web/src/features/palette/palette-panel.tsx`
  - Wraps and selects between global palette mode and contextual ESXi mode.
- `apps/web/src/features/palette/palette-panel.test.tsx`
  - Replaces flat-catalog assertions with staged navigation assertions.
- `apps/web/src/features/palette/index.ts`
  - Exports new palette pieces.
- `apps/web/src/features/canvas/topology-canvas.tsx`
  - Accepts dragged palette items, creates nodes at drop point, and allows repositioning existing nodes.
- `apps/web/src/features/canvas/topology-canvas.test.tsx`
  - Verifies empty state, drop behavior, and free movement behavior.
- `apps/web/src/features/canvas/node-renderers/shared.tsx`
  - Adds pointer interaction hooks for moving nodes while keeping node visuals minimal.
- `apps/web/src/store/canvas-store.ts`
  - Adds tiny helpers only if needed for node movement and generated placement.
- `apps/web/src/features/inspector/inspector-panel.tsx`
  - Keeps the empty state minimal, but preserves the full selected-state section stack.
- `apps/web/src/features/inspector/inspector-panel.test.tsx`
  - Verifies both minimal empty state and full selected state.
- `apps/web/src/app-shell.tsx`
  - Keeps shell composition stable while wiring the new palette flow and simplified inspector framing.
- `apps/web/src/styles.css`
  - Updates layout and interaction styling for the stepwise rail, canvas dropzone, and compact inspector empty state.

### Existing files intentionally unchanged unless tests require updates

- `apps/web/src/lib/api.ts`
- `apps/web/src/features/studio/studio-topbar.tsx`
- `apps/web/src/features/layers/layer-toolbar.tsx`
- `apps/web/src/features/project-profile/project-profile-panel.tsx`
- `apps/web/src/features/ai/copilot-panel.tsx`
- `apps/web/src/features/risks/risk-panel.tsx`

## Task 1: Define the global and contextual palette taxonomy

**Files:**
- Create: `apps/web/src/features/palette/palette-catalog.ts`
- Modify: `docs/superpowers/specs/2026-03-31-infra-digital-twin-object-catalog.md`
- Test: `apps/web/src/features/palette/palette-panel.test.tsx`

- [ ] **Step 1: Write the failing taxonomy test**

```ts
test("defines the global server path and contextual ESXi branch", () => {
  const globalPath = resolvePalettePath(["서버", "물리 서버", "역할", "ESXi"]);
  const contextualPath = resolveContextualPalettePath("esxi-server", ["가상화"]);

  assert.equal(globalPath.current.label, "ESXi");
  assert.equal(globalPath.current.leafItem?.type, "PhysicalServer");
  assert.equal(globalPath.current.leafItem?.attributes.os, "ESXi");
  assert.deepEqual(contextualPath.children.map((item) => item.label), [
    "클러스터",
    "리소스 풀"
  ]);
});
```

- [ ] **Step 2: Run the palette test to verify it fails**

Run: `corepack pnpm --filter @infra/web test -- --run features/palette/palette-panel.test.tsx`
Expected: FAIL because the current palette is still a flat grouped catalog with no contextual ESXi branch.

- [ ] **Step 3: Implement the taxonomy**

```ts
export type PaletteLevel = "대분류" | "중분류" | "문맥 분류" | "실제 오브젝트";

export interface PaletteCatalogNode {
  id: string;
  label: string;
  level: PaletteLevel;
  children?: PaletteCatalogNode[];
  leafItem?: PaletteItem;
}
```

- [ ] **Step 4: Run the palette test to verify it passes**

Run: `corepack pnpm --filter @infra/web test -- --run features/palette/palette-panel.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/features/palette/palette-catalog.ts docs/superpowers/specs/2026-03-31-infra-digital-twin-object-catalog.md apps/web/src/features/palette/palette-panel.test.tsx
git commit -m "feat(web): define stepwise palette taxonomy"
```

## Task 2: Replace the flat object rail with a stepwise navigator

**Files:**
- Create: `apps/web/src/features/palette/palette-stepper.tsx`
- Create: `apps/web/src/features/palette/palette-stepper.test.tsx`
- Modify: `apps/web/src/features/palette/palette-panel.tsx`
- Modify: `apps/web/src/features/palette/palette-panel.test.tsx`
- Modify: `apps/web/src/features/palette/index.ts`
- Modify: `apps/web/src/styles.css`

- [ ] **Step 1: Write the failing stepper tests**

```tsx
test("navigates through the global palette and supports back", async () => {
  render(<PalettePanel />);

  assert.equal(screen.queryByRole("button", { name: "ESXi" }), null);
  await user.click(screen.getByRole("button", { name: "서버" }));
  assert.ok(screen.getByRole("button", { name: "뒤로 가기" }));
  assert.ok(screen.getByRole("button", { name: "물리 서버" }));
  assert.equal(screen.queryByRole("button", { name: "ESXi" }), null);

  await user.click(screen.getByRole("button", { name: "물리 서버" }));
  assert.ok(screen.getByRole("button", { name: "역할" }));
  assert.equal(screen.queryByRole("button", { name: "ESXi" }), null);

  await user.click(screen.getByRole("button", { name: "역할" }));
  assert.ok(screen.getByRole("button", { name: "ESXi" }));
  assert.equal(screen.getByRole("button", { name: "ESXi" }).getAttribute("draggable"), "true");

  await user.click(screen.getByRole("button", { name: "뒤로 가기" }));
  assert.ok(screen.getByRole("button", { name: "네트워크" }));
});
```

- [ ] **Step 2: Run the stepper tests to verify they fail**

Run: `corepack pnpm --filter @infra/web test -- --run features/palette/palette-stepper.test.tsx features/palette/palette-panel.test.tsx`
Expected: FAIL because the stepper component does not exist yet.

- [ ] **Step 3: Implement the stepwise navigator**

```tsx
<section className="palette-stepper">
  <header className="palette-stepper__header">
    {canGoBack ? <button type="button">뒤로 가기</button> : null}
    <h3>{currentTitle}</h3>
  </header>
  <div className="palette-stepper__items">{/* current level items */}</div>
</section>
```

- [ ] **Step 4: Run the stepper tests to verify they pass**

Run: `corepack pnpm --filter @infra/web test -- --run features/palette/palette-stepper.test.tsx features/palette/palette-panel.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/features/palette apps/web/src/styles.css
git commit -m "feat(web): add stepwise palette navigator"
```

## Task 3: Make only final leaf objects draggable

**Files:**
- Create: `apps/web/src/features/palette/palette-dnd.ts`
- Modify: `apps/web/src/features/palette/palette-stepper.tsx`
- Modify: `apps/web/src/features/palette/palette-stepper.test.tsx`

- [ ] **Step 1: Write the failing drag tests**

```tsx
test("marks only final leaf objects as draggable", async () => {
  render(<PalettePanel />);

  assert.equal(screen.getByRole("button", { name: "서버" }).getAttribute("draggable"), null);
  assert.equal(screen.queryByRole("button", { name: "ESXi" }), null);

  await user.click(screen.getByRole("button", { name: "서버" }));
  await user.click(screen.getByRole("button", { name: "물리 서버" }));
  await user.click(screen.getByRole("button", { name: "역할" }));

  assert.equal(screen.getByRole("button", { name: "ESXi" }).getAttribute("draggable"), "true");
  assert.equal(screen.getByRole("button", { name: "ESXi" }).dataset.entityType, "PhysicalServer");
});
```

- [ ] **Step 2: Run the drag tests to verify they fail**

Run: `corepack pnpm --filter @infra/web test -- --run features/palette/palette-stepper.test.tsx`
Expected: FAIL because drag state is not defined yet.

- [ ] **Step 3: Implement leaf drag payload helpers**

```ts
export const PALETTE_DRAG_MIME = "application/x-infra-palette-item";

export function createPaletteDragPayload(item: PaletteItem) {
  return JSON.stringify(item);
}
```

- [ ] **Step 4: Run the drag tests to verify they pass**

Run: `corepack pnpm --filter @infra/web test -- --run features/palette/palette-stepper.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/features/palette
git commit -m "feat(web): add palette leaf drag payloads"
```

## Task 4: Support dropping new objects onto the canvas with free placement

**Files:**
- Create: `apps/web/src/features/canvas/canvas-drop-target.ts`
- Modify: `apps/web/src/features/canvas/topology-canvas.tsx`
- Modify: `apps/web/src/features/canvas/topology-canvas.test.tsx`
- Modify: `apps/web/src/store/canvas-store.ts`
- Modify: `apps/web/src/styles.css`

- [ ] **Step 1: Write the failing canvas drop tests**

```tsx
test("creates a node at the drop position", () => {
  render(<TopologyCanvas />);

  fireEvent.drop(screen.getByTestId("studio-canvas-dropzone"), {
    dataTransfer: createPaletteDataTransfer(esxiLeafItem),
    clientX: 420,
    clientY: 260
  });

  assert.match(renderToStaticMarkup(<TopologyCanvas />), /ESXi/);
});
```

- [ ] **Step 2: Run the canvas tests to verify they fail**

Run: `corepack pnpm --filter @infra/web test -- --run features/canvas/topology-canvas.test.tsx`
Expected: FAIL because the canvas does not accept palette drops yet.

- [ ] **Step 3: Implement free-placement drop handling**

```tsx
function handleDrop(event: DragEvent<HTMLDivElement>) {
  const item = parsePaletteDragPayload(event.dataTransfer);
  const point = resolveCanvasDropPoint(event, stageBounds);
  addNode(createCanvasNodeFromPalette(item, point));
}
```

- [ ] **Step 4: Run the canvas tests to verify they pass**

Run: `corepack pnpm --filter @infra/web test -- --run features/canvas/topology-canvas.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/features/canvas apps/web/src/store/canvas-store.ts apps/web/src/styles.css
git commit -m "feat(web): support dropping palette objects onto canvas"
```

## Task 5: Expose contextual ESXi palette branches for selected ESXi-role servers

**Files:**
- Modify: `apps/web/src/features/palette/palette-panel.tsx`
- Modify: `apps/web/src/features/palette/palette-panel.test.tsx`
- Modify: `apps/web/src/app-shell.tsx`
- Modify: `apps/web/src/store/canvas-store.ts`
- Modify: `apps/web/src/styles.css`

- [ ] **Step 1: Write the failing contextual palette tests**

```tsx
test("shows contextual ESXi branches when an ESXi-role server is selected", () => {
  seedSelectedEsxiServer();
  render(<PalettePanel />);

  assert.ok(screen.getByRole("button", { name: "가상화" }));
  assert.ok(screen.getByRole("button", { name: "네트워크" }));
  assert.ok(screen.getByRole("button", { name: "스토리지" }));
  assert.ok(screen.getByRole("button", { name: "워크로드" }));
  assert.ok(screen.getByRole("button", { name: "보호" }));
});

test("does not show contextual ESXi branches before an ESXi-role server is selected", () => {
  seedNoSelection();
  render(<PalettePanel />);

  assert.equal(screen.queryByRole("button", { name: "가상화" }), null);
  assert.equal(screen.queryByRole("button", { name: "스토리지" }), null);

  seedSelectedLinuxServer();
  render(<PalettePanel />);
  assert.equal(screen.queryByRole("button", { name: "가상화" }), null);
});
```

- [ ] **Step 2: Run the contextual palette tests to verify they fail**

Run: `corepack pnpm --filter @infra/web test -- --run features/palette/palette-panel.test.tsx`
Expected: FAIL because palette mode does not react to ESXi-role selection yet.

- [ ] **Step 3: Implement contextual palette mode**

```tsx
return selectedEntityIsEsxiRole ? (
  <PaletteStepper title="ESXi 설계" nodes={esxiContextNodes} />
) : (
  <PaletteStepper title="오브젝트" nodes={globalRootNodes} />
);
```

- [ ] **Step 4: Run the contextual palette tests to verify they pass**

Run: `corepack pnpm --filter @infra/web test -- --run features/palette/palette-panel.test.tsx features/palette/palette-stepper.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/features/palette apps/web/src/app-shell.tsx apps/web/src/store/canvas-store.ts apps/web/src/styles.css
git commit -m "feat(web): add contextual esxi palette branches"
```

## Task 6: Allow free movement of already placed canvas nodes

**Files:**
- Modify: `apps/web/src/features/canvas/topology-canvas.tsx`
- Modify: `apps/web/src/features/canvas/topology-canvas.test.tsx`
- Modify: `apps/web/src/features/canvas/node-renderers/shared.tsx`
- Modify: `apps/web/src/store/canvas-store.ts`
- Modify: `apps/web/src/styles.css`

- [ ] **Step 1: Write the failing node movement tests**

```tsx
test("updates node position when a node drag ends", () => {
  useCanvasStore.getState().addNode(sampleNode);
  render(<TopologyCanvas />);

  fireEvent.pointerDown(screen.getByTestId("canvas-node-sample"));
  fireEvent.pointerMove(screen.getByTestId("studio-canvas-dropzone"), { clientX: 540, clientY: 320 });
  fireEvent.pointerUp(screen.getByTestId("studio-canvas-dropzone"));

  assert.equal(useCanvasStore.getState().nodes[0]?.position.x, 540);
});
```

- [ ] **Step 2: Run the node movement tests to verify they fail**

Run: `corepack pnpm --filter @infra/web test -- --run features/canvas/topology-canvas.test.tsx`
Expected: FAIL because placed nodes are not movable yet.

- [ ] **Step 3: Implement free node movement**

```tsx
function handleNodeDrag(nodeId: string, nextPosition: CanvasPoint) {
  updateNode(nodeId, { position: nextPosition });
}
```

- [ ] **Step 4: Run the node movement tests to verify they pass**

Run: `corepack pnpm --filter @infra/web test -- --run features/canvas/topology-canvas.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/features/canvas apps/web/src/store/canvas-store.ts apps/web/src/styles.css
git commit -m "feat(web): allow free canvas node movement"
```

## Task 7: Simplify only the empty-state inspector and preserve the full selected-state stack

**Files:**
- Modify: `apps/web/src/features/inspector/inspector-panel.tsx`
- Modify: `apps/web/src/features/inspector/inspector-panel.test.tsx`
- Modify: `apps/web/src/app-shell.tsx`
- Modify: `apps/web/src/styles.css`

- [ ] **Step 1: Write the failing inspector tests**

```tsx
test("renders a minimal empty inspector", () => {
  const markup = renderToStaticMarkup(
    <InspectorPanel selectedEntity={null} relationships={[]} activeLayers={["physical"]} />
  );

  assert.match(markup, /선택된 오브젝트가 없습니다/);
  assert.doesNotMatch(markup, /기본 정보/);
  assert.doesNotMatch(markup, /속성/);
  assert.doesNotMatch(markup, /연결 관계/);
  assert.doesNotMatch(markup, /리스크 검토/);
  assert.doesNotMatch(markup, /AI 권고/);
});

test("renders the full section stack when a node is selected", () => {
  const markup = renderToStaticMarkup(
    <InspectorPanel selectedEntity={sampleEntity} relationships={sampleRelationships} activeLayers={["physical", "backup"]} />
  );

  assert.match(markup, /기본 정보/);
  assert.match(markup, /속성/);
  assert.match(markup, /연결 관계/);
  assert.match(markup, /리스크 검토/);
  assert.match(markup, /AI 권고/);
});
```

- [ ] **Step 2: Run the inspector tests to verify they fail**

Run: `corepack pnpm --filter @infra/web test -- --run features/inspector/inspector-panel.test.tsx`
Expected: FAIL because the current inspector is not minimal enough when empty and the selected-state section behavior is not explicitly locked.

- [ ] **Step 3: Implement the inspector behavior**

```tsx
{selectedEntity ? (
  <div className="inspector-panel__body">
    {/* 기본 정보 / 속성 / 연결 관계 / 리스크 검토 / AI 권고 */}
  </div>
) : (
  <div className="inspector-panel__empty">선택된 오브젝트가 없습니다.</div>
)}
```

- [ ] **Step 4: Run the inspector tests to verify they pass**

Run: `corepack pnpm --filter @infra/web test -- --run features/inspector/inspector-panel.test.tsx app-shell.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/features/inspector apps/web/src/app-shell.tsx apps/web/src/styles.css
git commit -m "feat(web): simplify empty studio inspector state"
```

## Task 8: Verify the revised studio end to end

**Files:**
- Modify: `docs/superpowers/specs/2026-03-31-infra-digital-twin-ui-refresh-design.md`
  - Update only if final labels or flow wording differ from the approved direction.

- [ ] **Step 1: Run the focused web tests**

Run: `corepack pnpm --filter @infra/web test -- --run features/palette/palette-panel.test.tsx features/palette/palette-stepper.test.tsx features/canvas/topology-canvas.test.tsx features/inspector/inspector-panel.test.tsx app-shell.test.tsx`
Expected: PASS

- [ ] **Step 2: Run the full web test suite**

Run: `corepack pnpm --filter @infra/web test`
Expected: PASS

- [ ] **Step 3: Run the workspace test suite**

Run: `corepack pnpm test`
Expected: PASS

- [ ] **Step 4: Manually verify the UX in dev mode**

Run:

```bash
corepack pnpm --filter @infra/api dev
corepack pnpm --filter @infra/web dev
```

Expected:
- left rail starts at `대분류`
- clicking drills through `대분류 -> 중분류 -> 문맥 분류 -> 실제 오브젝트` instead of expanding in place
- `뒤로 가기` returns to the previous level
- `서버 -> 물리 서버 -> 역할 -> ESXi` path is available for placing an ESXi-role server
- after selecting an ESXi-role server, the contextual palette shows `가상화 / 네트워크 / 스토리지 / 워크로드 / 보호`
- only final objects are draggable
- dropped objects appear where they were dropped
- placed objects can be moved freely
- right inspector stays minimal until something is selected
- after selection, the full stack `기본 정보 / 속성 / 연결 관계 / 리스크 검토 / AI 권고` appears

- [ ] **Step 5: Record remaining blockers and commit**

Run:

```text
corepack pnpm --filter @infra/web build
```

Expected: If `3221226505` still appears, record it as the existing Windows environment build blocker outside this UI interaction scope.

```bash
git add apps/web docs/superpowers/specs/2026-03-31-infra-digital-twin-ui-refresh-design.md docs/superpowers/plans/2026-03-31-infra-digital-twin-stepwise-studio-plan.md
git commit -m "feat(web): ship stepwise studio interaction refresh"
```
