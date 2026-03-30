import type { TopologyNodeRendererProps } from "./shared";
import { TopologyNodeCard } from "./shared";

export function ClusterNode(props: TopologyNodeRendererProps) {
  const subtitle = String(props.node.attributes.policy ?? "Cluster membership");

  return <TopologyNodeCard {...props} badge="Cluster" subtitle={subtitle} tone="cluster" />;
}
