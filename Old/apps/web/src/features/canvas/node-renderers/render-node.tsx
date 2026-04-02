import type { CanvasNode } from "../../../store/canvas-store";
import type { TopologyNodeRendererProps } from "./shared";
import { ClusterNode } from "./cluster-node";
import { DatastoreNode } from "./datastore-node";
import { NetworkNode } from "./network-node";
import { PlatformNode } from "./platform-node";
import { ServerNode } from "./server-node";
import { VmNode } from "./vm-node";
import { ZoneNode } from "./zone-node";

export function renderTopologyNode(node: CanvasNode, selected: boolean, onSelect: (entityId: string) => void) {
  const props: TopologyNodeRendererProps = {
    node,
    selected,
    onSelect
  };

  switch (node.type) {
    case "Zone":
      return <ZoneNode {...props} />;
    case "Platform":
    case "SimpliVityNode":
    case "BackupPolicy":
    case "RecoveryPoint":
      return <PlatformNode {...props} />;
    case "PhysicalServer":
    case "ESXiHost":
      return <ServerNode {...props} />;
    case "PhysicalSwitch":
    case "PhysicalPort":
    case "VirtualSwitch":
    case "PortGroup":
      return <NetworkNode {...props} />;
    case "VMwareCluster":
      return <ClusterNode {...props} />;
    case "Datastore":
      return <DatastoreNode {...props} />;
    case "VM":
      return <VmNode {...props} />;
    default:
      return <PlatformNode {...props} />;
  }
}
