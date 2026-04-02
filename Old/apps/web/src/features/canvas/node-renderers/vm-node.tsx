import type { TopologyNodeRendererProps } from "./shared";
import { TopologyNodeCard } from "./shared";

export function VmNode(props: TopologyNodeRendererProps) {
  const subtitle = String(props.node.attributes.os ?? "Virtual machine");

  return <TopologyNodeCard {...props} badge="VM" subtitle={subtitle} tone="vm" />;
}
