import { Fragment, useMemo, useState } from "react";
import type { EntityType, ProjectProfile } from "@infra/domain";
import { loadCanvasDocument, saveCanvasDocument, validateCanvasDocument } from "../../lib/api";
import { useCanvasStore } from "../../store/canvas-store";
import { useSelectionStore } from "../../store/selection-store";
import { InspectorPanel } from "../inspector";
import { LayerToolbar } from "../layers";
import { PalettePanel, defaultPaletteItems } from "../palette";
import { renderTopologyNode } from "./node-renderers/render-node";

const nodeWidth = 184;
const nodeHeight = 88;

function createNodeId(type: EntityType) {
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${type.toLowerCase()}-${suffix}`;
}

function getNodeCenter(x: number, y: number) {
  return {
    x: x + nodeWidth / 2,
    y: y + nodeHeight / 2
  };
}

function formatProjectProfile(profile: ProjectProfile) {
  return [
    `Environment: ${profile.environmentType}`,
    `Availability: ${profile.availability}`,
    `DR: ${profile.drRequirement}`,
    `Backup: ${profile.backupExpectation}`,
    `Cost: ${profile.costSensitivity}`
  ];
}

export function TopologyCanvas() {
  const nodes = useCanvasStore((state) => state.nodes);
  const edges = useCanvasStore((state) => state.edges);
  const activeLayers = useCanvasStore((state) => state.activeLayers);
  const projectProfile = useCanvasStore((state) => state.projectProfile);
  const canvasId = useCanvasStore((state) => state.id);
  const addNode = useCanvasStore((state) => state.addNode);
  const toggleLayer = useCanvasStore((state) => state.toggleLayer);
  const replaceDocument = useCanvasStore((state) => state.replaceDocument);
  const snapshot = useCanvasStore((state) => state.snapshot);
  const selection = useSelectionStore((state) => state);
  const selectedNode = useCanvasStore((state) => state.nodes.find((node) => node.id === state.selectedEntityId) ?? null);

  const [status, setStatus] = useState<string>("Ready");

  const edgeSegments = useMemo(() => {
    return edges
      .map((edge) => {
        const fromNode = nodes.find((node) => node.id === edge.from);
        const toNode = nodes.find((node) => node.id === edge.to);

        if (!fromNode || !toNode) {
          return null;
        }

        const from = getNodeCenter(fromNode.position.x, fromNode.position.y);
        const to = getNodeCenter(toNode.position.x, toNode.position.y);
        const midX = (from.x + to.x) / 2;
        const controlOffset = Math.max(Math.abs(to.x - from.x) * 0.22, 72);

        return {
          id: edge.id,
          label: edge.type,
          path: `M ${from.x} ${from.y} C ${from.x + controlOffset} ${from.y}, ${to.x - controlOffset} ${to.y}, ${to.x} ${to.y}`,
          labelPosition: {
            x: midX,
            y: (from.y + to.y) / 2 - 6
          }
        };
      })
      .filter((segment): segment is NonNullable<typeof segment> => segment !== null);
  }, [edges, nodes]);

  const inspectorRelationships = useMemo(
    () =>
      edges.map((edge) => ({
        id: edge.id,
        from: edge.from,
        to: edge.to,
        type: edge.type
      })),
    [edges]
  );

  function handleAddNode(template: (typeof defaultPaletteItems)[number]) {
    const offset = nodes.length * 22;

    addNode({
      id: createNodeId(template.type),
      type: template.type,
      name: template.title,
      position: {
        x: 48 + offset,
        y: 56 + offset * 0.6
      },
      attributes: template.attributes
    });
    selection.clearSelection();
    setStatus(`Added ${template.title}`);
  }

  async function handleSave() {
    await saveCanvasDocument(snapshot());
    setStatus(`Saved ${canvasId}`);
  }

  async function handleReload() {
    const document = await loadCanvasDocument(canvasId);
    replaceDocument(document);
    setStatus(`Reloaded ${canvasId}`);
  }

  async function handleValidate() {
    const result = await validateCanvasDocument(canvasId);
    setStatus(`Validation found ${result.issues.length} issue(s)`);
  }

  return (
    <div className="topology-canvas">
      <aside className="topology-canvas__panel topology-canvas__panel--palette">
        <div className="topology-canvas__header">
          <div>
            <p className="topology-canvas__eyebrow">Palette</p>
            <h2 className="topology-canvas__title">Topology Objects</h2>
          </div>
        </div>

        <div className="topology-canvas__palette">
          <PalettePanel items={defaultPaletteItems} onPick={handleAddNode} />

          <div className="topology-canvas__inspector-card">
            <h3 className="topology-canvas__inspector-title">Project profile</h3>
            <ul className="topology-canvas__inspector-list">
              {formatProjectProfile(projectProfile).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </aside>

      <section className="topology-canvas__panel topology-canvas__stage-panel">
        <div className="topology-canvas__header">
          <div>
            <p className="topology-canvas__eyebrow">Canvas</p>
            <h2 className="topology-canvas__title">Topology Canvas</h2>
          </div>
          <LayerToolbar activeLayers={activeLayers} onToggleLayer={toggleLayer} />
        </div>

        <div className="topology-canvas__toolbar">
          <button type="button" className="topology-canvas__button" onClick={() => void handleSave()}>
            Save
          </button>
          <button type="button" className="topology-canvas__button" onClick={() => void handleReload()}>
            Reload
          </button>
          <button type="button" className="topology-canvas__button" onClick={() => void handleValidate()}>
            Validate
          </button>
        </div>

        <div className="topology-canvas__stage">
          {nodes.length === 0 ? (
            <div className="topology-canvas__empty">Add objects from the palette to start the topology.</div>
          ) : (
            <>
              <svg className="topology-canvas__edges" viewBox="0 0 1400 800" aria-hidden="true">
                {edgeSegments.map((segment) => (
                  <g key={segment.id}>
                    <path className="topology-canvas__edge" d={segment.path} />
                    <text className="topology-canvas__edge-label" x={segment.labelPosition.x} y={segment.labelPosition.y}>
                      {segment.label}
                    </text>
                  </g>
                ))}
              </svg>

              {nodes.map((node) => (
                <Fragment key={node.id}>
                  {renderTopologyNode(node, selection.selectedEntityId === node.id, (entityId) => {
                    selection.selectEntity(entityId);
                    setStatus(`Selected ${node.name}`);
                  })}
                </Fragment>
              ))}
            </>
          )}
        </div>
      </section>

      <aside className="topology-canvas__panel topology-canvas__panel--inspector">
        <div className="topology-canvas__header">
          <div>
            <p className="topology-canvas__eyebrow">Inspector</p>
            <h2 className="topology-canvas__title">Selection</h2>
          </div>
        </div>

        <div className="topology-canvas__inspector-card">
          <h3 className="topology-canvas__inspector-title">Status</h3>
          <p>{status}</p>
        </div>

        <InspectorPanel
          selectedEntity={selectedNode}
          relationships={inspectorRelationships}
          activeLayers={activeLayers}
        />
      </aside>
    </div>
  );
}
