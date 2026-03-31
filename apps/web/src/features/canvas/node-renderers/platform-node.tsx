import type { TopologyNodeRendererProps } from "./shared";
import { TopologyNodeCard } from "./shared";

export function PlatformNode(props: TopologyNodeRendererProps) {
  const badgeByType: Record<string, string> = {
    Platform: "Platform",
    SimpliVityNode: "SimpliVity",
    BackupPolicy: "Backup",
    RecoveryPoint: "Recovery"
  };
  const subtitleByType: Record<string, string> = {
    Platform: String(props.node.attributes.role ?? "Infrastructure platform"),
    SimpliVityNode: String(props.node.attributes.cluster ?? "HCI compute node"),
    BackupPolicy: String(props.node.attributes.schedule ?? "Backup policy"),
    RecoveryPoint: String(props.node.attributes.window ?? "Recovery point")
  };

  return (
    <TopologyNodeCard
      {...props}
      badge={badgeByType[props.node.type] ?? "Platform"}
      subtitle={subtitleByType[props.node.type] ?? "Platform layer"}
      tone="platform"
    />
  );
}
