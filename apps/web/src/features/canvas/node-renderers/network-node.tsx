import type { TopologyNodeRendererProps } from "./shared";
import { TopologyNodeCard } from "./shared";

export function NetworkNode(props: TopologyNodeRendererProps) {
  const badgeByType: Record<string, string> = {
    PhysicalSwitch: "Switch",
    PhysicalPort: "Port",
    VirtualSwitch: "vSwitch",
    PortGroup: "Port Group"
  };

  const subtitleByType: Record<string, string> = {
    PhysicalSwitch: String(props.node.attributes.model ?? "Physical network fabric"),
    PhysicalPort: String(props.node.attributes.speed ?? "10G uplink"),
    VirtualSwitch: String(props.node.attributes.uplink ?? "Virtual network"),
    PortGroup: String(props.node.attributes.vlan ?? "Logical network segment")
  };

  return (
    <TopologyNodeCard
      {...props}
      badge={badgeByType[props.node.type] ?? "Network"}
      subtitle={subtitleByType[props.node.type] ?? "Network layer"}
      tone="network"
    />
  );
}
