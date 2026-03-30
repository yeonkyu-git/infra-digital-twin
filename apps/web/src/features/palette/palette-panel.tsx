import type { EntityType } from "@infra/domain";

export interface PaletteItem {
  type: EntityType;
  title: string;
  attributes: Record<string, unknown>;
}

export const defaultPaletteItems: PaletteItem[] = [
  {
    type: "Zone",
    title: "Zone",
    attributes: { purpose: "Production" }
  },
  {
    type: "Platform",
    title: "Platform",
    attributes: { role: "Management plane" }
  },
  {
    type: "PhysicalServer",
    title: "Physical Server",
    attributes: { os: "ESXi" }
  },
  {
    type: "PhysicalSwitch",
    title: "Physical Switch",
    attributes: { model: "ToR" }
  },
  {
    type: "VMwareCluster",
    title: "VMware Cluster",
    attributes: { policy: "HA enabled" }
  },
  {
    type: "Datastore",
    title: "Datastore",
    attributes: { capacity: "Shared HCI storage" }
  },
  {
    type: "VM",
    title: "VM",
    attributes: { os: "Application workload" }
  },
  {
    type: "BackupPolicy",
    title: "Backup Policy",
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
