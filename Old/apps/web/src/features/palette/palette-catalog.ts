import type { EntityType } from "@infra/domain";

export const PALETTE_FLOW_LEVELS = ["대분류", "중분류", "문맥 분류", "실제 오브젝트"] as const;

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

export interface SelectedServerContext {
  type: EntityType;
  role?: string;
  attributes: Record<string, unknown>;
}

export interface PaletteNavigatorState {
  selectedServer?: SelectedServerContext | null;
  path: string[];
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

export const GLOBAL_PALETTE_ROOTS: PaletteCatalogNode[] = [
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

export const ESXI_CONTEXTUAL_ROOTS: PaletteCatalogNode[] = [
  {
    id: "esxi-context-virtualization",
    label: "가상화",
    level: "문맥 분류",
    children: [
      {
        id: "esxi-context-virtualization-cluster",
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
        id: "esxi-context-virtualization-switch",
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
    id: "esxi-context-workload",
    label: "워크로드",
    level: "문맥 분류",
    children: [
      {
        id: "esxi-context-workload-vm",
        label: "가상 머신",
        level: "실제 오브젝트",
        leafItem: {
          type: "VM",
          title: "가상 머신",
          attributes: {
            guestOs: "Application workload"
          },
          category: "virtualization",
          subtype: "vm"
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
        id: "esxi-context-protection-backup",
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
      },
      {
        id: "esxi-context-protection-availability",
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

export function isSelectedEsxiServer(selectedServer: SelectedServerContext | null | undefined): boolean {
  return (
    selectedServer?.type === "PhysicalServer" &&
    selectedServer.role === "esxi" &&
    selectedServer.attributes.os === "ESXi"
  );
}

export function getPaletteRoots(selectedServer: SelectedServerContext | null | undefined): PaletteCatalogNode[] {
  return isSelectedEsxiServer(selectedServer) ? ESXI_CONTEXTUAL_ROOTS : GLOBAL_PALETTE_ROOTS;
}

export function createPaletteNavigatorState(
  selectedServer?: SelectedServerContext | null
): PaletteNavigatorState {
  return {
    selectedServer,
    path: []
  };
}

export function getPaletteCurrentNodes(state: PaletteNavigatorState): PaletteCatalogNode[] {
  let nodes = getPaletteRoots(state.selectedServer);

  for (const label of state.path) {
    const nextNode = nodes.find((node) => node.label === label);
    if (!nextNode?.children?.length) {
      return [];
    }

    nodes = nextNode.children;
  }

  return nodes;
}

export function getPaletteCurrentLevel(state: PaletteNavigatorState): PaletteFlowLevel {
  return getPaletteCurrentNodes(state)[0]?.level ?? "대분류";
}

export function canGoBackPaletteState(state: PaletteNavigatorState): boolean {
  return state.path.length > 0;
}

export function advancePaletteNavigatorState(
  state: PaletteNavigatorState,
  label: string
): PaletteNavigatorState {
  const currentNode = getPaletteCurrentNodes(state).find((node) => node.label === label);

  if (!currentNode?.children?.length) {
    return state;
  }

  return {
    ...state,
    path: [...state.path, label]
  };
}

export function goBackPaletteNavigatorState(state: PaletteNavigatorState): PaletteNavigatorState {
  if (state.path.length === 0) {
    return state;
  }

  return {
    ...state,
    path: state.path.slice(0, -1)
  };
}
