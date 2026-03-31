import { useCanvasStore } from "./store/canvas-store";
import { TopologyCanvas } from "./features/canvas/topology-canvas";
import { LayerToolbar } from "./features/layers";
import { PalettePanel } from "./features/palette";
import { StudioTopbar } from "./features/studio";

export function AppShell() {
  const activeLayers = useCanvasStore((state) => state.activeLayers);
  const toggleLayer = useCanvasStore((state) => state.toggleLayer);

  return (
    <div className="shell">
      <StudioTopbar
        layerToolbar={<LayerToolbar activeLayers={activeLayers} onToggleLayer={toggleLayer} />}
      />

      <aside className="shell__rail shell__rail--objects" data-testid="studio-object-rail">
        <PalettePanel />
      </aside>

      <section className="shell__canvas" data-testid="studio-canvas-region">
        <TopologyCanvas />
      </section>

      <aside className="shell__rail shell__rail--inspector" data-testid="studio-inspector-region">
        <h2>Inspector Region</h2>
      </aside>
    </div>
  );
}
