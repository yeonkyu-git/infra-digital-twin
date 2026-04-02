import type { TopologyNodeRendererProps } from "./shared";
import { TopologyNodeCard } from "./shared";

export function ZoneNode(props: TopologyNodeRendererProps) {
  const purpose = String(props.node.attributes.purpose ?? "Logical zone");

  return <TopologyNodeCard {...props} badge="Zone" subtitle={purpose} tone="zone" />;
}
