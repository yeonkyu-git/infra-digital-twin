import { Fragment, useMemo } from "react";
import { loadCanvasDocument, saveCanvasDocument, validateCanvasDocument } from "../../lib/api";
import { useCanvasStore } from "../../store/canvas-store";
import { renderTopologyNode } from "./node-renderers/render-node";

const nodeWidth = 184;
const nodeHeight = 88;

function getNodeCenter(x: number, y: number) {
  return {
    x: x + nodeWidth / 2,
    y: y + nodeHeight / 2
  };
}

export function TopologyCanvas() {
  const nodes = useCanvasStore((state) => state.nodes);
  const edges = useCanvasStore((state) => state.edges);
  const canvasId = useCanvasStore((state) => state.id);
  const replaceDocument = useCanvasStore((state) => state.replaceDocument);
  const snapshot = useCanvasStore((state) => state.snapshot);
  const selectedEntityId = useCanvasStore((state) => state.selectedEntityId);
  const selectEntity = useCanvasStore((state) => state.selectEntity);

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

  async function handleSave() {
    await saveCanvasDocument(snapshot());
  }

  async function handleReload() {
    const document = await loadCanvasDocument(canvasId);
    replaceDocument(document);
  }

  async function handleValidate() {
    await validateCanvasDocument(canvasId);
  }

  return (
    <section className="topology-canvas" aria-label="설계 캔버스">
      <div className="topology-canvas__header">
        <div>
          <p className="topology-canvas__eyebrow">Studio Canvas</p>
          <h2 className="topology-canvas__title">설계 캔버스</h2>
        </div>
        <div className="topology-canvas__toolbar" role="toolbar" aria-label="캔버스 작업">
          <button type="button" className="topology-canvas__button" onClick={() => void handleSave()}>
            저장
          </button>
          <button type="button" className="topology-canvas__button" onClick={() => void handleReload()}>
            불러오기
          </button>
          <button type="button" className="topology-canvas__button" onClick={() => void handleValidate()}>
            검증
          </button>
        </div>
      </div>

      <div className="topology-canvas__stage">
        {nodes.length === 0 ? (
          <div className="topology-canvas__empty">오브젝트를 배치해 구성을 시작하세요.</div>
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
                {renderTopologyNode(node, selectedEntityId === node.id, (entityId) => {
                  selectEntity(entityId);
                })}
              </Fragment>
            ))}
          </>
        )}
      </div>
    </section>
  );
}
