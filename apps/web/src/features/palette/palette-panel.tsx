import type { EntityType } from "@infra/domain";

export interface PaletteItem {
  type: EntityType;
  title: string;
  attributes: Record<string, unknown>;
  category?: string;
  subtype?: string;
  role?: string;
  variant?: string;
}

interface PaletteCatalogEntry {
  item: PaletteItem;
  subtitle: string;
  badge?: string;
  isEntryPoint?: boolean;
}

interface PaletteCatalogGroup {
  title: string;
  description: string;
  clusters: PaletteCatalogCluster[];
}

interface PaletteCatalogCluster {
  title: string;
  description: string;
  items: PaletteCatalogEntry[];
}

const defaultPaletteCatalog: PaletteCatalogGroup[] = [
  {
    title: "플랫폼",
    description: "platform / zone / platform",
    clusters: [
      {
        title: "기반 영역",
        description: "설계의 기준이 되는 범위와 공통 플랫폼",
        items: [
          {
            item: {
              type: "Zone",
              title: "구역",
              attributes: { purpose: "Production" },
              category: "platform",
              subtype: "zone"
            },
            subtitle: "platform / zone"
          },
          {
            item: {
              type: "Platform",
              title: "플랫폼",
              attributes: { role: "Management plane" },
              category: "platform",
              subtype: "platform"
            },
            subtitle: "platform / platform"
          }
        ]
      }
    ]
  },
  {
    title: "연산",
    description: "compute / server / physical + virtualization",
    clusters: [
      {
        title: "서버",
        description: "물리 서버와 ESXi 진입점",
        items: [
          {
            item: {
              type: "PhysicalServer",
              title: "물리 서버",
              attributes: { os: "Bare metal" },
              category: "compute",
              subtype: "server",
              role: "physical"
            },
            subtitle: "compute / server / physical"
          },
          {
            item: {
              type: "PhysicalServer",
              title: "ESXi",
              attributes: { os: "ESXi", role: "Virtualization entry point" },
              category: "compute",
              subtype: "server",
              role: "esxi-host"
            },
            subtitle: "compute / server / esxi-host",
            badge: "가상화 진입점",
            isEntryPoint: true
          },
          {
            item: {
              type: "PhysicalServer",
              title: "Linux 서버",
              attributes: { os: "Linux" },
              category: "compute",
              subtype: "server",
              role: "physical",
              variant: "linux"
            },
            subtitle: "compute / server / physical / linux"
          },
          {
            item: {
              type: "PhysicalServer",
              title: "Windows 서버",
              attributes: { os: "Windows" },
              category: "compute",
              subtype: "server",
              role: "physical",
              variant: "windows"
            },
            subtitle: "compute / server / physical / windows"
          }
        ]
      },
      {
        title: "가상화 설계",
        description: "ESXi 아래에 놓는 가상화 자산",
        items: [
          {
            item: {
              type: "VMwareCluster",
              title: "클러스터",
              attributes: { haEnabled: true, drsEnabled: true },
              category: "virtualization",
              subtype: "vmware-cluster"
            },
            subtitle: "virtualization / vmware-cluster"
          },
          {
            item: {
              type: "VirtualSwitch",
              title: "가상 스위치",
              attributes: { switchType: "vSwitch" },
              category: "virtualization",
              subtype: "virtual-switch"
            },
            subtitle: "virtualization / virtual-switch"
          },
          {
            item: {
              type: "VirtualSwitch",
              title: "분산 가상 스위치",
              attributes: { switchType: "distributed-vSwitch" },
              category: "virtualization",
              subtype: "distributed-virtual-switch"
            },
            subtitle: "virtualization / distributed-virtual-switch"
          },
          {
            item: {
              type: "PortGroup",
              title: "포트 그룹",
              attributes: { vlanId: 120, trafficType: "vm-network" },
              category: "virtualization",
              subtype: "port-group"
            },
            subtitle: "virtualization / port-group"
          },
          {
            item: {
              type: "VM",
              title: "VM",
              attributes: { guestOs: "Application workload" },
              category: "virtualization",
              subtype: "vm"
            },
            subtitle: "virtualization / vm"
          }
        ]
      }
    ]
  },
  {
    title: "네트워크 스위치",
    description: "network / switch, firewall, load-balancer",
    clusters: [
      {
        title: "장비",
        description: "연결과 경계를 담당하는 네트워크 장비",
        items: [
          {
            item: {
              type: "PhysicalSwitch",
              title: "L2 스위치",
              attributes: { model: "L2 switch" },
              category: "network",
              subtype: "switch",
              role: "l2"
            },
            subtitle: "network / switch / l2"
          },
          {
            item: {
              type: "PhysicalSwitch",
              title: "L3 스위치",
              attributes: { model: "L3 switch" },
              category: "network",
              subtype: "switch",
              role: "l3"
            },
            subtitle: "network / switch / l3"
          },
          {
            item: {
              type: "PhysicalSwitch",
              title: "L4 스위치",
              attributes: { model: "L4 switch" },
              category: "network",
              subtype: "switch",
              role: "l4"
            },
            subtitle: "network / switch / l4"
          },
          {
            item: {
              type: "PhysicalSwitch",
              title: "방화벽",
              attributes: { model: "Firewall" },
              category: "network",
              subtype: "firewall"
            },
            subtitle: "network / firewall"
          },
          {
            item: {
              type: "PhysicalSwitch",
              title: "로드 밸런서",
              attributes: { model: "Load Balancer" },
              category: "network",
              subtype: "load-balancer"
            },
            subtitle: "network / load-balancer"
          }
        ]
      }
    ]
  },
  {
    title: "스토리지",
    description: "storage / storage-array / variant",
    clusters: [
      {
        title: "저장소",
        description: "공유 저장소와 데이터스토어",
        items: [
          {
            item: {
              type: "Datastore",
              title: "HCI",
              attributes: { storageType: "HCI" },
              category: "storage",
              subtype: "storage-array",
              variant: "hci"
            },
            subtitle: "storage / storage-array / hci"
          },
          {
            item: {
              type: "Datastore",
              title: "SAN",
              attributes: { storageType: "SAN" },
              category: "storage",
              subtype: "storage-array",
              variant: "san"
            },
            subtitle: "storage / storage-array / san"
          },
          {
            item: {
              type: "Datastore",
              title: "NAS",
              attributes: { storageType: "NAS" },
              category: "storage",
              subtype: "storage-array",
              variant: "nas"
            },
            subtitle: "storage / storage-array / nas"
          }
        ]
      }
    ]
  },
  {
    title: "케이블",
    description: "cable / cable / fiber-patch, copper-patch",
    clusters: [
      {
        title: "연결",
        description: "물리 연결과 케이블 경로",
        items: [
          {
            item: {
              type: "PhysicalPort",
              title: "FC",
              attributes: { cableType: "FC" },
              category: "cable",
              subtype: "cable",
              variant: "fiber-patch"
            },
            subtitle: "cable / cable / fiber-patch"
          },
          {
            item: {
              type: "PhysicalPort",
              title: "UTP",
              attributes: { cableType: "UTP" },
              category: "cable",
              subtype: "cable",
              variant: "copper-patch"
            },
            subtitle: "cable / cable / copper-patch"
          }
        ]
      }
    ]
  },
  {
    title: "정책",
    description: "policy / backup-policy, retention-policy, availability-policy",
    clusters: [
      {
        title: "보호",
        description: "첫 단계에서 유지하는 운영 정책",
        items: [
          {
            item: {
              type: "BackupPolicy",
              title: "백업정책",
              attributes: { schedule: "Hourly" },
              category: "policy",
              subtype: "backup-policy"
            },
            subtitle: "policy / backup-policy"
          }
        ]
      }
    ]
  }
];

export const defaultPaletteItems: PaletteItem[] = defaultPaletteCatalog.flatMap((group) =>
  group.clusters.flatMap((cluster) => cluster.items.map(({ item }) => item))
);

export interface PalettePanelProps {
  items?: PaletteItem[];
  onPick?: (item: PaletteItem) => void;
}

function toCatalogGroups(items: PaletteItem[]): PaletteCatalogGroup[] {
  return [
    {
      title: "기본 항목",
      description: "외부에서 전달된 항목",
      clusters: [
        {
          title: "항목",
          description: "직접 전달된 항목",
          items: items.map((item) => ({
            item,
            subtitle: item.title
          }))
        }
      ]
    }
  ];
}

function renderCatalogEntry(entry: PaletteCatalogEntry, onPick?: (item: PaletteItem) => void) {
  const cardClassName = [
    "palette-card",
    entry.isEntryPoint ? "palette-card--entry-point" : ""
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      key={`${entry.item.type}:${entry.item.title}`}
      type="button"
      className={cardClassName}
      onClick={() => onPick?.(entry.item)}
    >
      <span className="palette-card__header">
        <span className="palette-card__title">{entry.item.title}</span>
        {entry.badge ? <span className="palette-card__badge">{entry.badge}</span> : null}
      </span>
      <span className="palette-card__meta">{entry.subtitle}</span>
      {entry.item.category && entry.item.subtype ? (
        <span className="palette-card__taxonomy">
          {entry.item.category} / {entry.item.subtype}
          {entry.item.role ? ` / ${entry.item.role}` : ""}
          {entry.item.variant ? ` / ${entry.item.variant}` : ""}
        </span>
      ) : null}
      <span className="palette-card__type">{entry.item.type}</span>
    </button>
  );
}

export function PalettePanel({ items, onPick }: PalettePanelProps) {
  const catalog = items ? toCatalogGroups(items) : defaultPaletteCatalog;

  return (
    <div className="palette-catalog">
      {catalog.map((group) => (
        <section key={group.title} className="palette-section" aria-label={group.title}>
          <header className="palette-section__header">
            <div>
              <h3 className="palette-section__title">{group.title}</h3>
              <p className="palette-section__description">{group.description}</p>
            </div>
            <span className="palette-section__count">{group.clusters.length}개</span>
          </header>
          <div className="palette-section__clusters">
            {group.clusters.map((cluster) => (
              <section key={`${group.title}:${cluster.title}`} className="palette-cluster">
                <header className="palette-cluster__header">
                  <div>
                    <h4 className="palette-cluster__title">{cluster.title}</h4>
                    <p className="palette-cluster__description">{cluster.description}</p>
                  </div>
                  <span className="palette-cluster__count">{cluster.items.length}개</span>
                </header>
                <div className="palette-cluster__items">
                  {cluster.items.map((entry) => renderCatalogEntry(entry, onPick))}
                </div>
              </section>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
