import type { CanvasLayer } from "../../store/canvas-store";

export const canvasLayers: CanvasLayer[] = ["physical", "virtual", "backup"];

export interface LayerToolbarProps {
  activeLayers: CanvasLayer[];
  onToggleLayer?: (layer: CanvasLayer) => void;
}

export function LayerToolbar({ activeLayers, onToggleLayer }: LayerToolbarProps) {
  const layerLabels: Record<CanvasLayer, string> = {
    physical: "물리",
    virtual: "가상",
    backup: "백업"
  };

  return (
    <div className="topology-canvas__toolbar studio-layer-toolbar" role="toolbar" aria-label="레이어 전환">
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
            {layerLabels[layer]}
          </button>
        );
      })}
    </div>
  );
}
