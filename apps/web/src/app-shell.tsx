import type { DigitalTwinEntity } from "@infra/domain";
import { InspectorPanel } from "./features/inspector";
import { LayerToolbar } from "./features/layers";
import { PalettePanel, defaultPaletteItems } from "./features/palette";

const sampleSelectedEntity: DigitalTwinEntity = {
  id: "cluster-01",
  type: "VMwareCluster",
  name: "SimpliVity Cluster",
  attributes: {
    policy: "HA enabled",
    datastore: "Primary datastore"
  }
};

const sampleRelationships = [
  { id: "rel-1", type: "contains", from: "zone-production", to: "cluster-01" },
  { id: "rel-2", type: "uses", from: "cluster-01", to: "datastore-01" }
];

const sampleLayers = ["physical", "virtual", "backup"] as const;

export function AppShell() {
  return (
    <div className="shell">
      <header className="shell__header">
        <div>
          <p className="shell__eyebrow">Ontology-Driven Infrastructure</p>
          <h1>Infra Digital Twin</h1>
        </div>
        <div className="shell__status">
          <span className="shell__status-dot" />
          <span>Design Workspace</span>
        </div>
      </header>

      <main className="shell__body">
        <aside className="panel panel--palette">
          <div className="panel__header">
            <h2>Palette</h2>
            <span>Objects</span>
          </div>
          <PalettePanel items={defaultPaletteItems} />
        </aside>

        <section className="canvas-panel">
          <div className="panel__header">
            <div>
              <h2>Topology Canvas</h2>
              <span>Production View</span>
            </div>
            <LayerToolbar activeLayers={[...sampleLayers]} />
          </div>
          <div className="canvas-stage">
            <div className="canvas-zone">
              <span className="canvas-zone__label">Production</span>
              <div className="canvas-node canvas-node--platform">SimpliVity Cluster</div>
              <div className="canvas-node canvas-node--server">ESXi Host A</div>
              <div className="canvas-node canvas-node--server">ESXi Host B</div>
              <svg className="canvas-links" viewBox="0 0 600 320" aria-hidden="true">
                <path d="M220 95 C280 95, 320 150, 380 150" />
                <path d="M220 95 C280 95, 320 220, 380 220" />
              </svg>
            </div>
          </div>
        </section>

        <aside className="panel panel--inspector">
          <div className="panel__header">
            <h2>Inspector</h2>
            <span>Context</span>
          </div>
          <InspectorPanel
            selectedEntity={sampleSelectedEntity}
            relationships={sampleRelationships}
            activeLayers={[...sampleLayers]}
          />
        </aside>
      </main>
    </div>
  );
}
