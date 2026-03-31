import type { EntityType } from "../../../../../packages/domain/src/entities";

export const PALETTE_FLOW_LEVELS = [
  "대분류",
  "중분류",
  "문맥 분류",
  "실제 오브젝트"
] as const;

export type PaletteFlowLevel = (typeof PALETTE_FLOW_LEVELS)[number];

export interface PaletteItem {
  type: EntityType;
  title: string;
  attributes: Record<string, unknown>;
  category?: string;
  subtype?: string;
  role?: string;
  variant?: string;
}

export interface PaletteCatalogNode {
  id: string;
  label: string;
  level: PaletteFlowLevel;
  children?: PaletteCatalogNode[];
  leafItem?: PaletteItem;
}

export interface PalettePathResolution {
  levels: Array<{ label: PaletteFlowLevel }>;
  current: PaletteCatalogNode;
  children: PaletteCatalogNode[];
}

export interface SelectedServerContext {
  type: EntityType;
  role?: string;
  attributes: Record<string, unknown>;
}

const esxiLeafItem: PaletteItem = {
  type: "PhysicalServer",
  title: "ESXi",
  attributes: {
    os: "ESXi",
    role: "esxi"
  },
  category: "compute",
  subtype: "server",
  role: "esxi"
};

const globalPaletteTree: PaletteCatalogNode[] = [
  {
    id: "compute",
    label: "서버",
    level: "대분류",
    children: [
      {
        id: "compute-server",
        label: "물리 서버",
        level: "중분류",
        children: [
          {
            id: "compute-server-role",
            label: "역할",
            level: "문맥 분류",
            children: [
              {
                id: "compute-server-role-esxi",
                label: "ESXi",
                level: "실제 오브젝트",
                leafItem: esxiLeafItem
              }
            ]
          }
        ]
      }
    ]
  }
];

const contextualEsxiBranches: PaletteCatalogNode[] = [
  {
    id: "esxi-context-virtualization",
    label: "가상화",
    level: "문맥 분류",
    children: [
      {
        id: "esxi-context-virtualization-vmware-cluster",
        label: "클러스터",
        level: "실제 오브젝트",
        leafItem: {
          type: "VMwareCluster",
          title: "클러스터",
          attributes: {
            haEnabled: true,
            drsEnabled: true
          },
          category: "virtualization",
          subtype: "vmware-cluster"
        }
      },
      {
        id: "esxi-context-virtualization-virtual-switch",
        label: "가상 스위치",
        level: "실제 오브젝트",
        leafItem: {
          type: "VirtualSwitch",
          title: "가상 스위치",
          attributes: {
            switchType: "vSwitch"
          },
          category: "virtualization",
          subtype: "virtual-switch"
        }
      }
    ]
  },
  {
    id: "esxi-context-network",
    label: "네트워크",
    level: "문맥 분류",
    children: [
      {
        id: "esxi-context-network-port-group",
        label: "포트 그룹",
        level: "실제 오브젝트",
        leafItem: {
          type: "PortGroup",
          title: "포트 그룹",
          attributes: {
            vlanId: 120,
            trafficType: "vm-network"
          },
          category: "virtualization",
          subtype: "port-group"
        }
      }
    ]
  },
  {
    id: "esxi-context-storage",
    label: "스토리지",
    level: "문맥 분류",
    children: [
      {
        id: "esxi-context-storage-datastore",
        label: "데이터스토어",
        level: "실제 오브젝트",
        leafItem: {
          type: "Datastore",
          title: "데이터스토어",
          attributes: {
            storageType: "vmfs",
            capacityGb: 2048
          },
          category: "storage",
          subtype: "datastore"
        }
      }
    ]
  },
  {
    id: "esxi-context-backup",
    label: "백업",
    level: "문맥 분류",
    children: [
      {
        id: "esxi-context-backup-policy",
        label: "백업 정책",
        level: "실제 오브젝트",
        leafItem: {
          type: "BackupPolicy",
          title: "백업 정책",
          attributes: {
            schedule: "Hourly"
          },
          category: "policy",
          subtype: "backup-policy"
        }
      }
    ]
  },
  {
    id: "esxi-context-protection",
    label: "보호",
    level: "문맥 분류",
    children: [
      {
        id: "esxi-context-protection-policy",
        label: "가용성 정책",
        level: "실제 오브젝트",
        leafItem: {
          type: "BackupPolicy",
          title: "가용성 정책",
          attributes: {
            policyType: "availability"
          },
          category: "policy",
          subtype: "availability-policy"
        }
      }
    ]
  }
];

function findNodeByPath(nodes: PaletteCatalogNode[], pathLabels: string[]): PaletteCatalogNode | undefined {
  let currentNodes = nodes;
  let currentNode: PaletteCatalogNode | undefined;

  for (const label of pathLabels) {
    currentNode = currentNodes.find((node) => node.label === label);
    if (!currentNode) {
      return undefined;
    }

    currentNodes = currentNode.children ?? [];
  }

  return currentNode;
}

export function resolvePalettePath(pathLabels: string[]): PalettePathResolution {
  const levels = PALETTE_FLOW_LEVELS.map((label) => ({ label }));
  const current = findNodeByPath(globalPaletteTree, pathLabels) ?? globalPaletteTree[0];

  return {
    levels,
    current,
    children: current.children ?? []
  };
}

export function resolveContextualPalettePath(
  selectedServer: SelectedServerContext | null | undefined,
  pathLabels: string[]
): PalettePathResolution {
  const isEsxiRole =
    selectedServer?.type === "PhysicalServer" &&
    selectedServer.role === "esxi" &&
    selectedServer.attributes.os === "ESXi";

  if (!isEsxiRole) {
    return {
      levels: PALETTE_FLOW_LEVELS.map((label) => ({ label })),
      current: {
        id: "contextual-empty",
        label: "",
        level: "대분류"
      },
      children: []
    };
  }

  const current = findNodeByPath(contextualEsxiBranches, pathLabels) ?? contextualEsxiBranches[0];

  return {
    levels: PALETTE_FLOW_LEVELS.map((label) => ({ label })),
    current,
    children: contextualEsxiBranches
  };
}
