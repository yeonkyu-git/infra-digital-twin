import {
  Fragment,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type MouseEvent as ReactMouseEvent
} from "react";
import { loadCanvasDocument, saveCanvasDocument, validateCanvasDocument } from "../../lib/api";
import type { CanvasNode, CanvasPoint } from "../../store/canvas-store";
import { useCanvasStore } from "../../store/canvas-store";
import type { PaletteItem } from "../palette/palette-catalog";
import { PALETTE_DRAG_MIME, parsePaletteDragPayload } from "../palette/palette-dnd";
import { renderTopologyNode } from "./node-renderers/render-node";

export const topologyNodeWidth = 184;
export const topologyNodeHeight = 88;

interface CanvasStageRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface CanvasClientPoint {
  x: number;
  y: number;
}

interface CanvasDropPointer {
  clientX: number;
  clientY: number;
}

interface NodeIdFactoryOptions {
  now?: () => number;
  random?: () => number;
}

interface ActiveCanvasDrag {
  nodeId: string;
  nodePosition: CanvasPoint;
  pointerStart: CanvasClientPoint;
  stageRect: CanvasStageRect;
}

function getNodeCenter(x: number, y: number) {
  return {
    x: x + topologyNodeWidth / 2,
    y: y + topologyNodeHeight / 2
  };
}

function clampCanvasPosition(position: CanvasPoint, stageRect: CanvasStageRect): CanvasPoint {
  const maxX = Math.max(0, stageRect.width - topologyNodeWidth);
  const maxY = Math.max(0, stageRect.height - topologyNodeHeight);

  return {
    x: Math.min(Math.max(position.x, 0), maxX),
    y: Math.min(Math.max(position.y, 0), maxY)
  };
}

export function getCanvasDropPosition(pointer: CanvasDropPointer, stageRect: CanvasStageRect): CanvasPoint {
  return clampCanvasPosition(
    {
      x: pointer.clientX - stageRect.left - topologyNodeWidth / 2,
      y: pointer.clientY - stageRect.top - topologyNodeHeight / 2
    },
    stageRect
  );
}

export function getCanvasDragPosition(
  nodePosition: CanvasPoint,
  pointerStart: CanvasClientPoint,
  pointerCurrent: CanvasClientPoint,
  stageRect: CanvasStageRect
): CanvasPoint {
  return clampCanvasPosition(
    {
      x: nodePosition.x + (pointerCurrent.x - pointerStart.x),
      y: nodePosition.y + (pointerCurrent.y - pointerStart.y)
    },
    stageRect
  );
}

export function createCanvasNodeFromPaletteItem(
  item: PaletteItem,
  position: CanvasPoint,
  idFactory: NodeIdFactoryOptions = {}
): CanvasNode {
  const now = idFactory.now ?? Date.now;
  const random = idFactory.random ?? Math.random;

  return {
    id: `${item.type.toLowerCase()}-${now().toString(36)}-${Math.round(random() * 1_000_000).toString(36)}`,
    type: item.type,
    name: item.title,
    position: { ...position },
    attributes: { ...item.attributes }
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
  const addNode = useCanvasStore((state) => state.addNode);
  const moveNode = useCanvasStore((state) => state.moveNode);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const activeDragRef = useRef<ActiveCanvasDrag | null>(null);
  const [isDropTarget, setIsDropTarget] = useState(false);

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

  useEffect(() => {
    function handleWindowMouseMove(event: MouseEvent) {
      const activeDrag = activeDragRef.current;

      if (!activeDrag) {
        return;
      }

      moveNode(
        activeDrag.nodeId,
        getCanvasDragPosition(
          activeDrag.nodePosition,
          activeDrag.pointerStart,
          { x: event.clientX, y: event.clientY },
          activeDrag.stageRect
        )
      );
    }

    function handleWindowMouseUp() {
      activeDragRef.current = null;
    }

    window.addEventListener("mousemove", handleWindowMouseMove);
    window.addEventListener("mouseup", handleWindowMouseUp);

    return () => {
      window.removeEventListener("mousemove", handleWindowMouseMove);
      window.removeEventListener("mouseup", handleWindowMouseUp);
    };
  }, [moveNode]);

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

  function handleStageDragOver(event: DragEvent<HTMLDivElement>) {
    const item = parsePaletteDragPayload(
      PALETTE_DRAG_MIME,
      event.dataTransfer.getData(PALETTE_DRAG_MIME)
    );

    if (!item) {
      return;
    }

    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    setIsDropTarget(true);
  }

  function handleStageDragLeave() {
    setIsDropTarget(false);
  }

  function handleStageDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDropTarget(false);

    if (!stageRef.current) {
      return;
    }

    const item = parsePaletteDragPayload(
      PALETTE_DRAG_MIME,
      event.dataTransfer.getData(PALETTE_DRAG_MIME)
    );

    if (!item) {
      return;
    }

    const stageRect = stageRef.current.getBoundingClientRect();
    const node = createCanvasNodeFromPaletteItem(
      item,
      getCanvasDropPosition(
        { clientX: event.clientX, clientY: event.clientY },
        {
          left: stageRect.left,
          top: stageRect.top,
          width: stageRect.width,
          height: stageRect.height
        }
      )
    );

    addNode(node);
    selectEntity(node.id);
  }

  function handleStageMouseDown(event: ReactMouseEvent<HTMLDivElement>) {
    if (event.button !== 0 || !stageRef.current || !(event.target instanceof Element)) {
      return;
    }

    const nodeElement = event.target.closest<HTMLElement>("[data-node-id]");
    const nodeId = nodeElement?.dataset.nodeId;

    if (!nodeId) {
      return;
    }

    const node = nodes.find((candidate) => candidate.id === nodeId);

    if (!node) {
      return;
    }

    const stageRect = stageRef.current.getBoundingClientRect();
    activeDragRef.current = {
      nodeId,
      nodePosition: { ...node.position },
      pointerStart: { x: event.clientX, y: event.clientY },
      stageRect: {
        left: stageRect.left,
        top: stageRect.top,
        width: stageRect.width,
        height: stageRect.height
      }
    };
    selectEntity(nodeId);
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

      <div
        ref={stageRef}
        className={`topology-canvas__stage${isDropTarget ? " is-drop-target" : ""}`}
        data-canvas-stage="true"
        onDragLeave={handleStageDragLeave}
        onDragOver={handleStageDragOver}
        onDrop={handleStageDrop}
        onMouseDown={handleStageMouseDown}
      >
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
