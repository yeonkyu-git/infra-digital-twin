import type { EntityType } from "@infra/domain";

export interface PaletteItem {
  type: EntityType;
  title: string;
  attributes: Record<string, unknown>;
}

export const defaultPaletteItems: PaletteItem[] = [
  {
    type: "Zone",
    title: "구역",
    attributes: { purpose: "Production" }
  },
  {
    type: "Platform",
    title: "플랫폼",
    attributes: { role: "Management plane" }
  },
  {
    type: "PhysicalServer",
    title: "물리서버",
    attributes: { os: "ESXi" }
  },
  {
    type: "PhysicalSwitch",
    title: "스위치",
    attributes: { model: "ToR" }
  },
  {
    type: "VMwareCluster",
    title: "클러스터",
    attributes: { policy: "HA enabled" }
  },
  {
    type: "Datastore",
    title: "데이터스토어",
    attributes: { capacity: "Shared HCI storage" }
  },
  {
    type: "VM",
    title: "가상머신",
    attributes: { os: "Application workload" }
  },
  {
    type: "BackupPolicy",
    title: "백업정책",
    attributes: { schedule: "Hourly" }
  }
];

export interface PalettePanelProps {
  items?: PaletteItem[];
  onPick?: (item: PaletteItem) => void;
}

export function PalettePanel({ items = defaultPaletteItems, onPick }: PalettePanelProps) {
  return (
    <div className="palette-grid">
      {items.map((item) => (
        <button
          key={item.type}
          type="button"
          className="palette-card"
          onClick={() => onPick?.(item)}
        >
          <span>{item.title}</span>
          <span>{item.type}</span>
        </button>
      ))}
    </div>
  );
}
