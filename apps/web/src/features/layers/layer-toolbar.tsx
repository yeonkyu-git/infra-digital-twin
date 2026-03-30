import type { CanvasLayer } from "../../store/canvas-store";

export const canvasLayers: CanvasLayer[] = ["physical", "virtual", "backup"];

export interface LayerToolbarProps {
  activeLayers: CanvasLayer[];
  onToggleLayer?: (layer: CanvasLayer) => void;
}

export function LayerToolbar({ activeLayers, onToggleLayer }: LayerToolbarProps) {
  return (
    <div className="topology-canvas__toolbar" aria-label="Topology layers">
      {canvasLayers.map((layer) => {
        const isActive = activeLayers.includes(layer);

        return (
          <button
            key={layer}
            type="button"
            className={`topology-canvas__button${isActive ? " is-active" : ""}`}
            aria-pressed={isActive}
            onClick={() => onToggleLayer?.(layer)}
          >
            {layer}
          </button>
        );
      })}
    </div>
  );
}
