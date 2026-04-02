import type { CanvasNode } from "../../../store/canvas-store";

export interface TopologyNodeRendererProps {
  node: CanvasNode;
  selected: boolean;
  onSelect: (entityId: string) => void;
}

interface TopologyNodeCardProps extends TopologyNodeRendererProps {
  badge: string;
  subtitle: string;
  tone: "zone" | "platform" | "server" | "network" | "cluster" | "datastore" | "vm";
}

export function TopologyNodeCard({ node, selected, onSelect, badge, subtitle, tone }: TopologyNodeCardProps) {
  return (
    <button
      type="button"
      className={`topology-node topology-node--${tone}${selected ? " is-selected" : ""}`}
      style={{ left: node.position.x, top: node.position.y }}
      aria-pressed={selected}
      draggable={false}
      data-canvas-node="true"
      data-node-id={node.id}
      data-selected={selected ? "true" : undefined}
      onClick={() => onSelect(node.id)}
    >
      <span className="topology-node__badge">{badge}</span>
      <strong className="topology-node__name">{node.name}</strong>
      <span className="topology-node__subtitle">{subtitle}</span>
    </button>
  );
}
