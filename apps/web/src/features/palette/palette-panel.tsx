import { useEffect, useState } from "react";
import {
  advancePaletteNavigatorState,
  canGoBackPaletteState,
  createPaletteNavigatorState,
  getPaletteCurrentLevel,
  getPaletteCurrentNodes,
  goBackPaletteNavigatorState,
  type PaletteCatalogNode,
  type PaletteItem,
  type PaletteNavigatorState,
  type SelectedServerContext
} from "./palette-catalog";

export interface PalettePanelProps {
  selectedServer?: SelectedServerContext | null;
  onPick?: (item: PaletteItem) => void;
}

export interface PaletteStepperViewProps {
  state: PaletteNavigatorState;
  onBack: () => void;
  onAdvance: (label: string) => void;
  onPick?: (item: PaletteItem) => void;
}

function renderNode(
  node: PaletteCatalogNode,
  onAdvance: (label: string) => void,
  onPick?: (item: PaletteItem) => void
) {
  const isLeaf = Boolean(node.leafItem);

  return (
    <button
      key={node.id}
      type="button"
      className={`palette-stepper__item ${isLeaf ? "palette-stepper__item--leaf" : "palette-stepper__item--branch"}`}
      data-kind={isLeaf ? "leaf" : "branch"}
      onClick={() => (isLeaf ? onPick?.(node.leafItem as PaletteItem) : onAdvance(node.label))}
    >
      <span className="palette-stepper__item-label">{node.label}</span>
      <span className="palette-stepper__item-level">{node.level}</span>
      {isLeaf && node.leafItem ? (
        <>
          <span className="palette-stepper__item-meta">
            {node.leafItem.category} / {node.leafItem.subtype}
            {node.leafItem.role ? ` / ${node.leafItem.role}` : ""}
            {node.leafItem.variant ? ` / ${node.leafItem.variant}` : ""}
          </span>
          <span className="palette-stepper__item-type">{node.leafItem.type}</span>
        </>
      ) : null}
    </button>
  );
}

export function PaletteStepperView({ state, onBack, onAdvance, onPick }: PaletteStepperViewProps) {
  const currentNodes = getPaletteCurrentNodes(state);
  const currentLevel = getPaletteCurrentLevel(state);
  const canGoBack = canGoBackPaletteState(state);

  return (
    <section className="palette-stepper" aria-label="palette">
      <header className="palette-stepper__header">
        <div className="palette-stepper__title-group">
          <p className="palette-stepper__eyebrow">단계 전환</p>
          <h3 className="palette-stepper__title">{currentLevel}</h3>
          <p className="palette-stepper__flow">대분류 → 중분류 → 문맥 분류 → 실제 오브젝트</p>
        </div>
        {canGoBack ? (
          <button type="button" className="palette-stepper__back" onClick={onBack}>
            뒤로 가기
          </button>
        ) : null}
      </header>
      <div className="palette-stepper__items" data-step={currentLevel}>
        {currentNodes.map((node) => renderNode(node, onAdvance, onPick))}
      </div>
    </section>
  );
}

export function PalettePanel({ selectedServer, onPick }: PalettePanelProps) {
  const [state, setState] = useState<PaletteNavigatorState>(() => createPaletteNavigatorState(selectedServer));

  useEffect(() => {
    setState(createPaletteNavigatorState(selectedServer));
  }, [selectedServer]);

  return (
    <PaletteStepperView
      state={state}
      onBack={() => setState(goBackPaletteNavigatorState)}
      onAdvance={(label) => setState((current) => advancePaletteNavigatorState(current, label))}
      onPick={onPick}
    />
  );
}
