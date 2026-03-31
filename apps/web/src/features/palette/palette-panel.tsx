import { useEffect, useState, type DragEvent } from "react";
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
import { PALETTE_DRAG_MIME, createPaletteDragPayload } from "./palette-dnd";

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

interface PaletteStepItemProps {
  node: PaletteCatalogNode;
  onAdvance: (label: string) => void;
  onPick?: (item: PaletteItem) => void;
}

function getPaletteStepItemClassName(isLeaf: boolean) {
  return `palette-stepper__item ${isLeaf ? "palette-stepper__item--leaf" : "palette-stepper__item--branch"}`;
}

function getPaletteStepItemMeta(item: PaletteItem) {
  const segments = [item.category, item.subtype];

  if (item.role) {
    segments.push(item.role);
  }

  if (item.variant) {
    segments.push(item.variant);
  }

  return segments.filter(Boolean).join(" / ");
}

function PaletteStepItem({ node, onAdvance, onPick }: PaletteStepItemProps) {
  const isLeaf = Boolean(node.leafItem);
  const leafItem = node.leafItem;

  function handleDragStart(event: DragEvent<HTMLButtonElement>) {
    if (!leafItem) {
      return;
    }

    event.dataTransfer.effectAllowed = "copy";
    event.dataTransfer.setData(PALETTE_DRAG_MIME, createPaletteDragPayload(leafItem));
  }

  return (
    <button
      type="button"
      className={getPaletteStepItemClassName(isLeaf)}
      draggable={isLeaf ? true : undefined}
      data-kind={isLeaf ? "leaf" : "branch"}
      data-entity-type={leafItem?.type}
      data-palette-node={isLeaf ? "leaf" : "branch"}
      onDragStart={handleDragStart}
      onClick={() => (leafItem ? onPick?.(leafItem) : onAdvance(node.label))}
    >
      <span className="palette-stepper__item-label">{node.label}</span>
      <span className="palette-stepper__item-level">{node.level}</span>
      {leafItem ? (
        <>
          <span className="palette-stepper__item-meta">{getPaletteStepItemMeta(leafItem)}</span>
          <span className="palette-stepper__item-type">{leafItem.type}</span>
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
    <section className="palette-stepper" aria-label="palette" data-palette-level={currentLevel}>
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
        {currentNodes.map((node) => (
          <PaletteStepItem key={node.id} node={node} onAdvance={onAdvance} onPick={onPick} />
        ))}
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
