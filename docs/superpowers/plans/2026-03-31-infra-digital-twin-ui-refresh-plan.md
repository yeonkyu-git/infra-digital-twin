# Infra Digital Twin UI Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rework the web MVP into a Korean-first, canvas-first architecture studio with a persistent left object rail, whiteboard-style canvas, and contextual right inspector.

**Architecture:** Keep the existing store and API contracts intact while rebuilding the shell around a studio layout. Separate shell composition, top-bar actions, object rail, canvas presentation, and inspector content so each task has one owner. Keep behavior stable where possible, but move layer switching into the top bar and keep AI/risk tools visually secondary.

**Tech Stack:** React, TypeScript, Vitest, Testing Library, Zustand, existing `@infra/domain` package, Vite CSS pipeline

---

## File Structure

### Existing files to modify

- `apps/web/src/App.tsx`
  - Keep entry rendering thin.
- `apps/web/src/App.test.tsx`
  - Verify the app renders the studio shell.
- `apps/web/src/app-shell.tsx`
  - Own top-level studio composition and wire real child regions in the correct task.
- `apps/web/src/app-shell.test.tsx`
  - Verify shell regions and final composition.
- `apps/web/src/styles.css`
  - Own the global visual system for the Architect Studio layout.
- `apps/web/src/features/canvas/topology-canvas.tsx`
  - Own canvas content, canvas empty state, node selection, and save/reload/validate actions.
- `apps/web/src/features/canvas/topology-canvas.test.tsx`
  - Verify canvas-first behavior, empty state, and selection emphasis.
- `apps/web/src/features/palette/palette-panel.tsx`
  - Own the Korean object rail content.
- `apps/web/src/features/palette/palette-panel.test.tsx`
  - Verify Korean object labels.
- `apps/web/src/features/inspector/inspector-panel.tsx`
  - Own basic detail, attributes, relationships, and compact empty state.
- `apps/web/src/features/inspector/inspector-panel.test.tsx`
  - Verify compact empty state and selected-node content.
- `apps/web/src/features/layers/layer-toolbar.tsx`
  - Render layer-switching controls inside the top bar region.
- `apps/web/src/features/layers/layer-toolbar.test.tsx`
  - Verify Korean layer labels.
- `apps/web/src/features/project-profile/project-profile-panel.tsx`
- `apps/web/src/features/project-profile/project-profile-panel.test.tsx`
- `apps/web/src/features/ai/copilot-panel.tsx`
- `apps/web/src/features/ai/copilot-panel.test.tsx`
- `apps/web/src/features/risks/risk-panel.tsx`
- `apps/web/src/features/risks/risk-panel.test.tsx`
  - Keep current behavior but restyle and relabel to fit the contextual inspector.
- `apps/web/src/features/canvas/node-renderers/cluster-node.tsx`
- `apps/web/src/features/canvas/node-renderers/datastore-node.tsx`
- `apps/web/src/features/canvas/node-renderers/network-node.tsx`
- `apps/web/src/features/canvas/node-renderers/platform-node.tsx`
- `apps/web/src/features/canvas/node-renderers/server-node.tsx`
- `apps/web/src/features/canvas/node-renderers/vm-node.tsx`
- `apps/web/src/features/canvas/node-renderers/zone-node.tsx`
- `apps/web/src/features/canvas/node-renderers/shared.tsx`
  - Simplify node chrome into diagram-block styling.

### New files to create

- `apps/web/src/features/studio/studio-topbar.tsx`
  - Own top bar title and global actions: `새 캔버스`, `저장`, `불러오기`, `검증`, `AI 리뷰`.
- `apps/web/src/features/studio/studio-topbar.test.tsx`
  - Verify top bar labels and callbacks.
- `apps/web/src/features/studio/index.ts`
  - Barrel export for studio shell components.

### Existing files intentionally unchanged for behavior

- `apps/web/src/lib/api.ts`
  - Keep network requests and payload contracts unchanged.
- `apps/web/src/store/canvas-store.ts`
  - Keep state shape stable unless a UI-only selector improvement is required.

## Task 1: Lock the studio shell regions

**Files:**
- Modify: `apps/web/src/app-shell.test.tsx`
- Modify: `apps/web/src/App.test.tsx`
- Modify: `apps/web/src/app-shell.tsx`
- Test: `apps/web/src/app-shell.test.tsx`

- [ ] **Step 1: Write the failing shell tests**

```tsx
test("renders the studio frame regions", () => {
  const markup = renderToStaticMarkup(<AppShell />);

  assert.match(markup, /data-testid="studio-topbar"/);
  assert.match(markup, /data-testid="studio-object-rail"/);
  assert.match(markup, /data-testid="studio-canvas-region"/);
  assert.match(markup, /data-testid="studio-inspector-region"/);
});
```

- [ ] **Step 2: Run the shell tests to verify failure**

Run: `corepack pnpm --filter @infra/web test -- --run app-shell.test.tsx App.test.tsx`
Expected: FAIL because the current shell still renders the old dashboard composition.

- [ ] **Step 3: Implement the minimal shell regions**

```tsx
export function AppShell() {
  return (
    <div className="studio-shell">
      <header data-testid="studio-topbar" />
      <div className="studio-shell__layout">
        <aside data-testid="studio-object-rail" />
        <section data-testid="studio-canvas-region" />
        <aside data-testid="studio-inspector-region" />
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run the shell tests to verify pass**

Run: `corepack pnpm --filter @infra/web test -- --run app-shell.test.tsx App.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/App.test.tsx apps/web/src/app-shell.test.tsx apps/web/src/app-shell.tsx
git commit -m "feat(web): add studio shell regions"
```

## Task 2: Implement the top bar and wire layer switching into it

**Files:**
- Create: `apps/web/src/features/studio/studio-topbar.tsx`
- Create: `apps/web/src/features/studio/studio-topbar.test.tsx`
- Create: `apps/web/src/features/studio/index.ts`
- Modify: `apps/web/src/app-shell.tsx`
- Modify: `apps/web/src/features/layers/layer-toolbar.tsx`
- Modify: `apps/web/src/features/layers/layer-toolbar.test.tsx`
- Modify: `apps/web/src/styles.css`
- Test: `apps/web/src/features/studio/studio-topbar.test.tsx`

- [ ] **Step 1: Write the failing top-bar tests**

```tsx
it("renders Korean studio actions and layer switches in the top bar", () => {
  render(
    <StudioTopbar
      onCreateCanvas={vi.fn()}
      onSave={vi.fn()}
      onReload={vi.fn()}
      onValidate={vi.fn()}
      onReview={vi.fn()}
      layerToolbar={<div>물리 가상 백업</div>}
    />
  );

  expect(screen.getByRole("button", { name: "새 캔버스" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "저장" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "검증" })).toBeInTheDocument();
  expect(screen.getByText("물리 가상 백업")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run the top-bar tests to verify failure**

Run: `corepack pnpm --filter @infra/web test -- --run features/studio/studio-topbar.test.tsx features/layers/layer-toolbar.test.tsx`
Expected: FAIL because the top-bar component does not exist and layers are not yet top-bar-owned.

- [ ] **Step 3: Implement the top bar**

```tsx
<header className="studio-topbar" data-testid="studio-topbar">
  <div className="studio-topbar__title">
    <p>인프라 디지털 트윈</p>
    <h1>설계 스튜디오</h1>
  </div>
  <div className="studio-topbar__actions">
    <button>새 캔버스</button>
    <button>저장</button>
    <button>불러오기</button>
    <button>검증</button>
    <button>AI 리뷰</button>
  </div>
  <div className="studio-topbar__layers">{layerToolbar}</div>
</header>
```

- [ ] **Step 4: Run the top-bar tests**

Run: `corepack pnpm --filter @infra/web test -- --run features/studio/studio-topbar.test.tsx features/layers/layer-toolbar.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/features/studio apps/web/src/features/layers apps/web/src/app-shell.tsx apps/web/src/styles.css
git commit -m "feat(web): add studio top bar"
```

## Task 3: Implement the Korean object rail and wire it into the shell

**Files:**
- Modify: `apps/web/src/features/palette/palette-panel.tsx`
- Modify: `apps/web/src/features/palette/palette-panel.test.tsx`
- Modify: `apps/web/src/app-shell.tsx`
- Modify: `apps/web/src/styles.css`
- Test: `apps/web/src/features/palette/palette-panel.test.tsx`

- [ ] **Step 1: Write the failing object-rail tests**

```tsx
it("renders Korean object labels", () => {
  render(<PalettePanel />);

  expect(screen.getByRole("button", { name: /구역/ })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /플랫폼/ })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /물리서버/ })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /백업정책/ })).toBeInTheDocument();
});
```

- [ ] **Step 2: Run the object-rail tests to verify failure**

Run: `corepack pnpm --filter @infra/web test -- --run features/palette/palette-panel.test.tsx`
Expected: FAIL because the palette still uses English labels.

- [ ] **Step 3: Implement the object rail and replace the shell placeholder**

```tsx
<aside data-testid="studio-object-rail" className="studio-shell__rail">
  <PalettePanel />
</aside>
```

- [ ] **Step 4: Run the object-rail tests**

Run: `corepack pnpm --filter @infra/web test -- --run features/palette/palette-panel.test.tsx app-shell.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/features/palette apps/web/src/app-shell.tsx apps/web/src/styles.css
git commit -m "feat(web): wire Korean object rail"
```

## Task 4: Rebuild the canvas as a whiteboard studio and wire it into the shell

**Files:**
- Modify: `apps/web/src/features/canvas/topology-canvas.tsx`
- Modify: `apps/web/src/features/canvas/topology-canvas.test.tsx`
- Modify: `apps/web/src/app-shell.tsx`
- Modify: `apps/web/src/styles.css`
- Test: `apps/web/src/features/canvas/topology-canvas.test.tsx`

- [ ] **Step 1: Write the failing canvas tests**

```tsx
it("renders the Korean empty state", () => {
  render(<TopologyCanvas />);

  expect(screen.getByText("설계 캔버스")).toBeInTheDocument();
  expect(screen.getByText("오브젝트를 배치해 구성을 시작하세요.")).toBeInTheDocument();
});

it("marks the selected node and emphasizes relationships", async () => {
  render(<TopologyCanvas />);

  await userEvent.click(screen.getByRole("button", { name: /구역/ }));
  await userEvent.click(screen.getByRole("button", { name: /플랫폼/ }));
  await userEvent.click(screen.getAllByTestId(/canvas-node-/)[0]);

  expect(screen.getAllByTestId(/canvas-node-/)[0]).toHaveAttribute("data-selected", "true");
});
```

- [ ] **Step 2: Run the canvas tests to verify failure**

Run: `corepack pnpm --filter @infra/web test -- --run features/canvas/topology-canvas.test.tsx`
Expected: FAIL because the current canvas is still English-first and not wired for the new selection markers.

- [ ] **Step 3: Implement the new canvas and replace the shell placeholder**

```tsx
<section data-testid="studio-canvas-region" className="studio-shell__canvas">
  <TopologyCanvas />
</section>
```

- [ ] **Step 4: Run the canvas tests**

Run: `corepack pnpm --filter @infra/web test -- --run features/canvas/topology-canvas.test.tsx app-shell.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/features/canvas apps/web/src/app-shell.tsx apps/web/src/styles.css
git commit -m "feat(web): rebuild studio canvas"
```

## Task 5: Rebuild the contextual inspector and wire the real panels into the shell

**Files:**
- Modify: `apps/web/src/features/inspector/inspector-panel.tsx`
- Modify: `apps/web/src/features/inspector/inspector-panel.test.tsx`
- Modify: `apps/web/src/features/project-profile/project-profile-panel.tsx`
- Modify: `apps/web/src/features/project-profile/project-profile-panel.test.tsx`
- Modify: `apps/web/src/features/ai/copilot-panel.tsx`
- Modify: `apps/web/src/features/ai/copilot-panel.test.tsx`
- Modify: `apps/web/src/features/risks/risk-panel.tsx`
- Modify: `apps/web/src/features/risks/risk-panel.test.tsx`
- Modify: `apps/web/src/app-shell.tsx`
- Modify: `apps/web/src/styles.css`
- Test: `apps/web/src/features/inspector/inspector-panel.test.tsx`

- [ ] **Step 1: Write the failing inspector tests**

```tsx
it("shows a compact empty inspector", () => {
  render(<InspectorPanel selectedEntity={null} relationships={[]} activeLayers={["physical"]} />);

  expect(screen.getByText("선택한 오브젝트가 없습니다.")).toBeInTheDocument();
});

it("shows Korean detail sections for a selected entity", () => {
  render(<InspectorPanel selectedEntity={entity} relationships={[]} activeLayers={["physical"]} />);

  expect(screen.getByText("기본 정보")).toBeInTheDocument();
  expect(screen.getByText("속성")).toBeInTheDocument();
  expect(screen.getByText("연결 관계")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run inspector-related tests to verify failure**

Run: `corepack pnpm --filter @infra/web test -- --run features/inspector/inspector-panel.test.tsx features/project-profile/project-profile-panel.test.tsx features/ai/copilot-panel.test.tsx features/risks/risk-panel.test.tsx`
Expected: FAIL because the current inspector and related panels are still English-first and not compact when empty.

- [ ] **Step 3: Implement the contextual inspector and replace the shell placeholder**

```tsx
<aside data-testid="studio-inspector-region" className="studio-shell__inspector">
  <section className="studio-shell__inspector-primary">
    <InspectorPanel
      selectedEntity={selectedNode}
      relationships={inspectorRelationships}
      activeLayers={activeLayers}
    />
  </section>
  <ProjectProfilePanel profile={projectProfile} onChange={updateProjectProfile} />
  <RiskPanel {...riskProps} />
  <AiCopilotPanel {...copilotProps} />
</aside>
```

- [ ] **Step 4: Run inspector-related tests**

Run: `corepack pnpm --filter @infra/web test -- --run features/inspector/inspector-panel.test.tsx features/project-profile/project-profile-panel.test.tsx features/ai/copilot-panel.test.tsx features/risks/risk-panel.test.tsx app-shell.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/features/inspector apps/web/src/features/project-profile apps/web/src/features/ai apps/web/src/features/risks apps/web/src/app-shell.tsx apps/web/src/styles.css
git commit -m "feat(web): wire contextual inspector"
```

## Task 6: Simplify node rendering and finalize Korean layer labels

**Files:**
- Modify: `apps/web/src/features/layers/layer-toolbar.tsx`
- Modify: `apps/web/src/features/layers/layer-toolbar.test.tsx`
- Modify: `apps/web/src/features/canvas/node-renderers/cluster-node.tsx`
- Modify: `apps/web/src/features/canvas/node-renderers/datastore-node.tsx`
- Modify: `apps/web/src/features/canvas/node-renderers/network-node.tsx`
- Modify: `apps/web/src/features/canvas/node-renderers/platform-node.tsx`
- Modify: `apps/web/src/features/canvas/node-renderers/server-node.tsx`
- Modify: `apps/web/src/features/canvas/node-renderers/vm-node.tsx`
- Modify: `apps/web/src/features/canvas/node-renderers/zone-node.tsx`
- Modify: `apps/web/src/features/canvas/node-renderers/shared.tsx`
- Modify: `apps/web/src/styles.css`
- Test: `apps/web/src/features/layers/layer-toolbar.test.tsx`
- Test: `apps/web/src/features/canvas/topology-canvas.test.tsx`

- [ ] **Step 1: Write the failing layer/node tests**

```tsx
it("renders Korean layer labels", () => {
  render(<LayerToolbar activeLayers={["physical"]} onToggleLayer={vi.fn()} />);

  expect(screen.getByRole("button", { name: "물리" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "가상" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "백업" })).toBeInTheDocument();
});
```

- [ ] **Step 2: Run the focused tests to verify failure**

Run: `corepack pnpm --filter @infra/web test -- --run features/layers/layer-toolbar.test.tsx features/canvas/topology-canvas.test.tsx`
Expected: FAIL because layers are not fully localized and nodes are still heavier than the approved diagram-block style.

- [ ] **Step 3: Implement the simplified node chrome**

```tsx
const LAYER_LABELS = {
  physical: "물리",
  virtual: "가상",
  backup: "백업"
} as const;
```

- [ ] **Step 4: Run the focused tests**

Run: `corepack pnpm --filter @infra/web test -- --run features/layers/layer-toolbar.test.tsx features/canvas/topology-canvas.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/features/layers apps/web/src/features/canvas/node-renderers apps/web/src/styles.css
git commit -m "feat(web): simplify studio nodes"
```

## Task 7: Verify the refreshed UI end to end

**Files:**
- Modify: `docs/superpowers/specs/2026-03-31-infra-digital-twin-ui-refresh-design.md`
  - Only if terminology must be reconciled after implementation.
- Test: `apps/web/src/**/*.test.tsx`

- [ ] **Step 1: Run the full web test suite**

Run: `corepack pnpm --filter @infra/web test`
Expected: PASS

- [ ] **Step 2: Run the workspace test suite**

Run: `corepack pnpm test`
Expected: PASS

- [ ] **Step 3: Manually verify the refreshed shell in dev mode**

Run:

```bash
corepack pnpm --filter @infra/api dev
corepack pnpm --filter @infra/web dev
```

Expected:
- `http://localhost:5173` renders the Korean architecture studio layout
- the left object rail is visible
- the center canvas is dominant and bright
- the right inspector stays compact when nothing is selected
- selecting a node strengthens node and relationship styling

- [ ] **Step 4: Record any remaining non-UI blockers**

Run:

```text
corepack pnpm --filter @infra/web build
```

Expected: If it still fails with Windows-specific `3221226505`, record it explicitly as an environment issue outside the UI refresh scope.

- [ ] **Step 5: Commit**

```bash
git add apps/web docs/superpowers/specs/2026-03-31-infra-digital-twin-ui-refresh-design.md
git commit -m "feat(web): ship architecture studio refresh"
```
