import type { ReactNode } from "react";
import {
  getPaletteRoots,
  PALETTE_FLOW_LEVELS,
  type PaletteCatalogNode,
  type PaletteItem,
  type SelectedServerContext
} from "./palette-catalog";

export interface PalettePanelProps {
  selectedServer?: SelectedServerContext | null;
  onPick?: (item: PaletteItem) => void;
}

function renderNode(node: PaletteCatalogNode, onPick?: (item: PaletteItem) => void): ReactNode {
  if (node.leafItem) {
    return (
      <button
        key={node.id}
        type="button"
        className="palette-node palette-node--leaf"
        onClick={() => onPick?.(node.leafItem)}
      >
        <span className="palette-node__label">{node.label}</span>
        <span className="palette-node__meta">
          {node.leafItem.category} / {node.leafItem.subtype}
          {node.leafItem.role ? ` / ${node.leafItem.role}` : ""}
          {node.leafItem.variant ? ` / ${node.leafItem.variant}` : ""}
        </span>
        <span className="palette-node__type">{node.leafItem.type}</span>
      </button>
    );
  }

  return (
    <section key={node.id} className="palette-node palette-node--section">
      <header className="palette-node__header">
        <span className="palette-node__level">{node.level}</span>
        <span className="palette-node__label">{node.label}</span>
      </header>
      <div className="palette-node__children">
        {node.children?.map((child) => renderNode(child, onPick))}
      </div>
    </section>
  );
}

export function PalettePanel({ selectedServer, onPick }: PalettePanelProps) {
  const roots = getPaletteRoots(selectedServer);

  return (
    <section className="palette-catalog" aria-label="palette">
      <header className="palette-catalog__header">
        <p className="palette-catalog__flow">{PALETTE_FLOW_LEVELS.join(" → ")}</p>
      </header>
      <div className="palette-catalog__roots">{roots.map((node) => renderNode(node, onPick))}</div>
    </section>
  );
}
