export const OBJECT_CATALOG = [
  {
    category: "compute",
    label: "컴퓨팅",
    items: [
      {
        type: "bare-metal-server",
        label: "베어메탈 서버",
        shortLabel: "BMS",
        visual: "BMS",
        statusDefault: "running",
        libraryMeta: "물리 컴퓨트",
        fieldSchema: [
          { key: "hostname", label: "Hostname", input: "text", required: true },
          { key: "cpuSockets", label: "Socket", input: "number", required: true },
          { key: "cpuCores", label: "Core", input: "number", required: true },
          { key: "cpuThreads", label: "Thread", input: "number", required: false },
          { key: "memoryGb", label: "Memory(GB)", input: "number", required: true },
          { key: "nicCount", label: "NIC Count", input: "number", required: true },
          { key: "osType", label: "OS", input: "select", options: ["Linux", "Windows"], required: true },
          { key: "osVersion", label: "OS Version", input: "text", required: true },
          { key: "powerState", label: "Power State", input: "select", options: ["on", "off", "standby", "unknown"], required: true },
          { key: "vendor", label: "Vendor", input: "text", required: false },
          { key: "model", label: "Model", input: "text", required: false },
          { key: "managementIp", label: "Management IP", input: "text", required: false },
          { key: "workloadRole", label: "Workload Role", input: "text", required: false },
          { key: "profile", label: "Profile", input: "text", required: false }
        ],
        repeatableSchema: [
          {
            key: "ipAddresses",
            label: "IP Addresses",
            addLabel: "Add IP",
            fields: [
              { key: "type", label: "Type", input: "text" },
              { key: "address", label: "IP", input: "text" }
            ]
          }
        ],
        defaults: {
          name: "베어메탈 서버",
          meta: {
            hostname: "",
            cpuSockets: 2,
            cpuCores: 16,
            cpuThreads: 32,
            memoryGb: 128,
            nicCount: 4,
            osType: "Linux",
            osVersion: "",
            powerState: "on",
            vendor: "",
            model: "",
            managementIp: "",
            workloadRole: "",
            profile: "general",
            ipAddresses: [{ type: "service", address: "" }]
          }
        }
      },
      {
        type: "virtualization-host",
        label: "가상화 호스트",
        shortLabel: "VHOST",
        visual: "VH",
        statusDefault: "running",
        libraryMeta: "하이퍼바이저",
        fieldSchema: [
          { key: "hostname", label: "Hostname", input: "text", required: true },
          { key: "hypervisorType", label: "Hypervisor", input: "select", options: ["vmware_esxi", "hyper_v", "kvm", "nutanix_ahv", "other"], required: true },
          { key: "hypervisorVersion", label: "Version", input: "text", required: true },
          { key: "clusterName", label: "Cluster", input: "text", required: true },
          { key: "status", label: "Status", input: "select", options: ["healthy", "warning", "critical", "maintenance"], required: true },
          { key: "vendor", label: "Vendor", input: "text", required: false },
          { key: "model", label: "Model", input: "text", required: false },
          { key: "managementIp", label: "Management IP", input: "text", required: false },
          { key: "cpuSockets", label: "Socket", input: "number", required: true },
          { key: "cpuCores", label: "Core", input: "number", required: true },
          { key: "memoryGb", label: "Memory(GB)", input: "number", required: true },
          { key: "nicCount", label: "NIC Count", input: "number", required: true },
          { key: "hbaCount", label: "HBA Count", input: "number", required: false },
          { key: "vmCount", label: "VM Count", input: "number", required: false },
          { key: "poweredOnVmCount", label: "Powered On VM", input: "number", required: false },
          { key: "templateCount", label: "Template Count", input: "number", required: false },
          { key: "utilizationSummary", label: "Utilization", input: "text", required: false },
          { key: "vSwitchCount", label: "vSwitch Count", input: "number", required: false },
          { key: "portGroupCount", label: "Port Group Count", input: "number", required: false },
          { key: "uplinkSummary", label: "Uplink Summary", input: "text", required: false },
          { key: "physicalUplinkMappingSummary", label: "Uplink Mapping", input: "text", required: false },
          { key: "datastoreCount", label: "Datastore Count", input: "number", required: false },
          { key: "datastoreTypeSummary", label: "Datastore Type", input: "text", required: false },
          { key: "totalCapacityTb", label: "Capacity(TB)", input: "number", required: false },
          { key: "freeCapacityTb", label: "Free(TB)", input: "number", required: false },
          { key: "datastoreAccessSummary", label: "Datastore Access", input: "text", required: false },
          { key: "virtualSwitchSummary", label: "vSwitch Summary", input: "text", required: false },
          { key: "managementPlatform", label: "Management Platform", input: "text", required: false }
        ],
        defaults: {
          name: "가상화 호스트",
          meta: {
            hostname: "esxi-01",
            hypervisorType: "vmware_esxi",
            hypervisorVersion: "8.0 U3",
            clusterName: "cluster-prod-01",
            status: "healthy",
            vendor: "Dell",
            model: "PowerEdge R760",
            managementIp: "10.10.10.21",
            cpuSockets: 2,
            cpuCores: 24,
            memoryGb: 256,
            nicCount: 6,
            hbaCount: 2,
            vmCount: 12,
            poweredOnVmCount: 10,
            templateCount: 2,
            utilizationSummary: "CPU 42% · Memory 61%",
            vSwitchCount: 2,
            portGroupCount: 6,
            uplinkSummary: "vmnic0-3 active",
            physicalUplinkMappingSummary: "vSwitch0 -> vmnic0,1 / vSwitch1 -> vmnic2,3",
            datastoreCount: 3,
            datastoreTypeSummary: "VMFS · NFS",
            totalCapacityTb: 48,
            freeCapacityTb: 17,
            datastoreAccessSummary: "FC + NFS",
            virtualSwitchSummary: "vSwitch0, vSwitch1",
            managementPlatform: "vCenter",
            virtualMachines: [
              {
                id: "vm-app-01",
                name: "vm-app-01",
                powerState: "on",
                role: "app",
                guestOsType: "Linux",
                guestOsVersion: "RHEL 9.4",
                vcpuCount: 4,
                memoryGb: 16,
                ipAddresses: [{ type: "service", address: "10.10.20.11" }],
                diskIds: ["disk-app-os", "disk-app-data"],
                portGroupRefs: ["pg-prod-app"]
              },
              {
                id: "vm-db-01",
                name: "vm-db-01",
                powerState: "on",
                role: "db",
                guestOsType: "Linux",
                guestOsVersion: "RHEL 8.8",
                vcpuCount: 8,
                memoryGb: 32,
                ipAddresses: [{ type: "service", address: "10.10.20.21" }],
                diskIds: ["disk-db-os", "disk-db-data"],
                portGroupRefs: ["pg-prod-db"]
              },
              {
                id: "vm-batch-01",
                name: "vm-batch-01",
                powerState: "off",
                role: "batch",
                guestOsType: "Windows",
                guestOsVersion: "Windows Server 2022",
                vcpuCount: 4,
                memoryGb: 12,
                ipAddresses: [{ type: "service", address: "10.10.20.31" }],
                diskIds: ["disk-batch-os"],
                portGroupRefs: ["pg-batch"]
              }
            ],
            vmDisks: [
              { id: "disk-app-os", vmId: "vm-app-01", label: "OS Disk", sizeGb: 80, provisioningType: "thin", datastoreId: "ds-prod-01" },
              { id: "disk-app-data", vmId: "vm-app-01", label: "Data Disk", sizeGb: 200, provisioningType: "thin", datastoreId: "ds-prod-02" },
              { id: "disk-db-os", vmId: "vm-db-01", label: "OS Disk", sizeGb: 120, provisioningType: "thick", datastoreId: "ds-prod-01" },
              { id: "disk-db-data", vmId: "vm-db-01", label: "DB Disk", sizeGb: 500, provisioningType: "thick", datastoreId: "ds-prod-03" },
              { id: "disk-batch-os", vmId: "vm-batch-01", label: "OS Disk", sizeGb: 100, provisioningType: "thin", datastoreId: "ds-prod-02" }
            ],
            datastores: [
              { id: "ds-prod-01", name: "datastore-prod-01", type: "VMFS", protocol: "FC", capacityTb: 18, freeTb: 6, consumerVmIds: ["vm-app-01", "vm-db-01"] },
              { id: "ds-prod-02", name: "datastore-dev-01", type: "NFS", protocol: "NFS", capacityTb: 12, freeTb: 5, consumerVmIds: ["vm-app-01", "vm-batch-01"] },
              { id: "ds-prod-03", name: "datastore-archive-01", type: "VMFS", protocol: "FC", capacityTb: 18, freeTb: 6, consumerVmIds: ["vm-db-01"] }
            ],
            virtualSwitches: [
              { id: "vsw-0", name: "vSwitch0", mtu: 1500, uplinkIds: ["uplink-0", "uplink-1"], portGroupIds: ["pg-mgmt", "pg-vmotion", "pg-prod-app"] },
              { id: "vsw-1", name: "vSwitch1", mtu: 9000, uplinkIds: ["uplink-2", "uplink-3"], portGroupIds: ["pg-prod-db", "pg-batch"] }
            ],
            portGroups: [
              { id: "pg-mgmt", name: "PG-MGMT", vSwitchId: "vsw-0", vlanId: 10 },
              { id: "pg-vmotion", name: "PG-VMOTION", vSwitchId: "vsw-0", vlanId: 20 },
              { id: "pg-prod-app", name: "PG-PROD-APP", vSwitchId: "vsw-0", vlanId: 120 },
              { id: "pg-prod-db", name: "PG-PROD-DB", vSwitchId: "vsw-1", vlanId: 130 },
              { id: "pg-batch", name: "PG-BATCH", vSwitchId: "vsw-1", vlanId: 140 }
            ],
            uplinks: [
              { id: "uplink-0", name: "Uplink 1", physicalNicName: "vmnic0", speed: "10G", target: "L3 Switch A" },
              { id: "uplink-1", name: "Uplink 2", physicalNicName: "vmnic1", speed: "10G", target: "L3 Switch B" },
              { id: "uplink-2", name: "Uplink 3", physicalNicName: "vmnic2", speed: "10G", target: "L3 Switch A" },
              { id: "uplink-3", name: "Uplink 4", physicalNicName: "vmnic3", speed: "10G", target: "L3 Switch B" }
            ],
            internalRelations: [
              { id: "rel-vm-app-pg", sourceId: "vm-app-01", targetId: "pg-prod-app", relationshipType: "connected_to" },
              { id: "rel-vm-db-pg", sourceId: "vm-db-01", targetId: "pg-prod-db", relationshipType: "connected_to" },
              { id: "rel-vm-batch-pg", sourceId: "vm-batch-01", targetId: "pg-batch", relationshipType: "connected_to" },
              { id: "rel-disk-app-os-ds", sourceId: "disk-app-os", targetId: "ds-prod-01", relationshipType: "stored_on" },
              { id: "rel-disk-app-data-ds", sourceId: "disk-app-data", targetId: "ds-prod-02", relationshipType: "stored_on" },
              { id: "rel-disk-db-os-ds", sourceId: "disk-db-os", targetId: "ds-prod-01", relationshipType: "stored_on" },
              { id: "rel-disk-db-data-ds", sourceId: "disk-db-data", targetId: "ds-prod-03", relationshipType: "stored_on" },
              { id: "rel-disk-batch-os-ds", sourceId: "disk-batch-os", targetId: "ds-prod-02", relationshipType: "stored_on" }
            ]
          }
        }
      },
      {
        type: "container-host",
        label: "컨테이너 호스트",
        shortLabel: "CHOST",
        visual: "CH",
        statusDefault: "running",
        libraryMeta: "쿠버네티스 노드",
        fieldSchema: [
          { key: "hostname", label: "Hostname", input: "text", required: true },
          { key: "kubernetesDistribution", label: "Distribution", input: "text", required: true },
          { key: "kubernetesVersion", label: "Kubernetes Version", input: "text", required: true },
          { key: "clusterName", label: "Cluster", input: "text", required: true },
          { key: "nodeRole", label: "Node Role", input: "select", options: ["control_plane", "worker", "infra", "edge"], required: true },
          { key: "containerRuntime", label: "Runtime", input: "select", options: ["containerd", "cri_o", "docker", "other"], required: true },
          { key: "cpuCores", label: "Core", input: "number", required: true },
          { key: "memoryGb", label: "Memory(GB)", input: "number", required: true },
          { key: "osType", label: "OS", input: "select", options: ["Linux", "Windows"], required: true },
          { key: "osVersion", label: "OS Version", input: "text", required: true },
          { key: "podCapacity", label: "Pod Capacity", input: "number", required: false },
          { key: "currentPodCount", label: "Current Pod Count", input: "number", required: false },
          { key: "cniType", label: "CNI", input: "text", required: false },
          { key: "profile", label: "Profile", input: "text", required: false }
        ],
        defaults: {
          name: "컨테이너 호스트",
          meta: {
            hostname: "",
            kubernetesDistribution: "kubernetes",
            kubernetesVersion: "",
            clusterName: "",
            nodeRole: "worker",
            containerRuntime: "containerd",
            cpuCores: 16,
            memoryGb: 128,
            osType: "Linux",
            osVersion: "",
            podCapacity: 110,
            currentPodCount: 0,
            cniType: "",
            profile: "worker"
          }
        }
      }
    ]
  },
  {
    category: "network",
    label: "네트워크",
    items: [
      {
        type: "l2-switch",
        label: "L2 스위치",
        shortLabel: "L2",
        visual: "L2",
        statusDefault: "ready",
        libraryMeta: "스위칭",
        fieldSchema: [
          { key: "vendor", label: "Vendor", input: "text", required: true },
          { key: "model", label: "Model", input: "text", required: true },
          { key: "mgmtIp", label: "Management IP", input: "text", required: true },
          { key: "portCount", label: "Port Count", input: "number", required: true }
        ],
        defaults: {
          name: "L2 Switch",
          meta: {
            vendor: "",
            model: "",
            mgmtIp: "",
            portCount: 48
          }
        }
      },
      {
        type: "l3-switch",
        label: "L3 스위치",
        shortLabel: "L3",
        visual: "L3",
        statusDefault: "ready",
        libraryMeta: "라우팅",
        fieldSchema: [
          { key: "vendor", label: "Vendor", input: "text", required: true },
          { key: "model", label: "Model", input: "text", required: true },
          { key: "mgmtIp", label: "Management IP", input: "text", required: true },
          { key: "routingMode", label: "Routing", input: "text", required: true }
        ],
        defaults: {
          name: "L3 Switch",
          meta: {
            vendor: "",
            model: "",
            mgmtIp: "",
            routingMode: "dynamic"
          }
        }
      },
      {
        type: "l4-switch",
        label: "L4 스위치",
        shortLabel: "L4",
        visual: "L4",
        statusDefault: "ready",
        libraryMeta: "ADC",
        fieldSchema: [
          { key: "vendor", label: "Vendor", input: "text", required: true },
          { key: "model", label: "Model", input: "text", required: true },
          { key: "mgmtIp", label: "Management IP", input: "text", required: true },
          { key: "virtualIpCount", label: "VIP Count", input: "number", required: true }
        ],
        defaults: {
          name: "L4 Switch",
          meta: {
            vendor: "",
            model: "",
            mgmtIp: "",
            virtualIpCount: 4
          }
        }
      },
      {
        type: "firewall",
        label: "방화벽",
        shortLabel: "FW",
        visual: "FW",
        statusDefault: "ready",
        libraryMeta: "보안",
        fieldSchema: [
          { key: "vendor", label: "Vendor", input: "text", required: true },
          { key: "model", label: "Model", input: "text", required: true },
          { key: "mgmtIp", label: "Management IP", input: "text", required: true },
          { key: "mode", label: "Mode", input: "text", required: true }
        ],
        defaults: {
          name: "Firewall",
          meta: {
            vendor: "",
            model: "",
            mgmtIp: "",
            mode: "ha"
          }
        }
      },
      {
        type: "load-balancer",
        label: "로드밸런서",
        shortLabel: "LB",
        visual: "LB",
        statusDefault: "ready",
        libraryMeta: "트래픽",
        fieldSchema: [
          { key: "vendor", label: "Vendor", input: "text", required: true },
          { key: "model", label: "Model", input: "text", required: true },
          { key: "mgmtIp", label: "Management IP", input: "text", required: true },
          { key: "virtualIpCount", label: "VIP Count", input: "number", required: true }
        ],
        defaults: {
          name: "Load Balancer",
          meta: {
            vendor: "",
            model: "",
            mgmtIp: "",
            virtualIpCount: 2
          }
        }
      }
    ]
  },
  {
    category: "storage",
    label: "스토리지",
    items: [
      {
        type: "san-array",
        label: "SAN 스토리지",
        shortLabel: "SAN",
        visual: "SAN",
        statusDefault: "healthy",
        libraryMeta: "블록",
        fieldSchema: [
          { key: "vendor", label: "Vendor", input: "text", required: true },
          { key: "model", label: "Model", input: "text", required: true },
          { key: "protocol", label: "Protocol", input: "text", required: true },
          { key: "capacityTb", label: "Capacity(TB)", input: "number", required: true },
          { key: "mgmtIp", label: "Management IP", input: "text", required: true }
        ],
        defaults: {
          name: "SAN Storage",
          meta: {
            vendor: "",
            model: "",
            protocol: "FC",
            capacityTb: 48,
            mgmtIp: ""
          }
        }
      },
      {
        type: "nas-array",
        label: "NAS 스토리지",
        shortLabel: "NAS",
        visual: "NAS",
        statusDefault: "healthy",
        libraryMeta: "파일",
        fieldSchema: [
          { key: "vendor", label: "Vendor", input: "text", required: true },
          { key: "model", label: "Model", input: "text", required: true },
          { key: "protocol", label: "Protocol", input: "text", required: true },
          { key: "capacityTb", label: "Capacity(TB)", input: "number", required: true },
          { key: "mgmtIp", label: "Management IP", input: "text", required: true }
        ],
        defaults: {
          name: "NAS Storage",
          meta: {
            vendor: "",
            model: "",
            protocol: "NFS",
            capacityTb: 64,
            mgmtIp: ""
          }
        }
      }
    ]
  }
];

const LEGACY_TYPE_ALIASES = {
  "physical-server": "bare-metal-server",
  "hypervisor-appliance": "virtualization-host"
};

export function getCatalogMap() {
  const map = {};
  for (const section of OBJECT_CATALOG) {
    for (const item of section.items) {
      map[item.type] = { ...item, category: section.category, section: section.label };
    }
  }

  for (const [legacyType, canonicalType] of Object.entries(LEGACY_TYPE_ALIASES)) {
    if (map[canonicalType]) {
      map[legacyType] = {
        ...map[canonicalType],
        type: legacyType,
        legacyType: canonicalType
      };
    }
  }

  return map;
}
