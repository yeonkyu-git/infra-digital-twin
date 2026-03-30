import type { TopologyNodeRendererProps } from "./shared";
import { TopologyNodeCard } from "./shared";

export function DatastoreNode(props: TopologyNodeRendererProps) {
  const subtitle = String(props.node.attributes.capacity ?? "Shared storage");

  return <TopologyNodeCard {...props} badge="Datastore" subtitle={subtitle} tone="datastore" />;
}
