import type { TopologyNodeRendererProps } from "./shared";
import { TopologyNodeCard } from "./shared";

export function ServerNode(props: TopologyNodeRendererProps) {
  const badge = props.node.type === "ESXiHost" ? "ESXi Host" : "Server";
  const subtitle =
    props.node.type === "ESXiHost"
      ? String(props.node.attributes.uplink ?? "Virtualization host")
      : String(props.node.attributes.os ?? "Physical compute");

  return <TopologyNodeCard {...props} badge={badge} subtitle={subtitle} tone="server" />;
}
