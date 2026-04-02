const OBJECT_CATALOG = [
  {
    category: "compute",
    items: [
      {
        type: "bare-metal-server",
        requiredMetaFields: ["hostname", "cpuSockets", "cpuCores", "memoryGb", "nicCount", "osType", "osVersion", "powerState"]
      },
      {
        type: "virtualization-host",
        requiredMetaFields: ["hostname", "hypervisorType", "hypervisorVersion", "clusterName", "cpuSockets", "cpuCores", "memoryGb", "nicCount"]
      },
      {
        type: "container-host",
        requiredMetaFields: ["hostname", "kubernetesDistribution", "kubernetesVersion", "clusterName", "nodeRole", "containerRuntime", "cpuCores", "memoryGb", "osType", "osVersion"]
      }
    ]
  },
  {
    category: "network",
    items: [
      { type: "l2-switch", requiredMetaFields: ["vendor", "model", "mgmtIp", "portCount"] },
      { type: "l3-switch", requiredMetaFields: ["vendor", "model", "mgmtIp", "routingMode"] },
      { type: "l4-switch", requiredMetaFields: ["vendor", "model", "mgmtIp", "virtualIpCount"] },
      { type: "firewall", requiredMetaFields: ["vendor", "model", "mgmtIp", "mode"] },
      { type: "load-balancer", requiredMetaFields: ["vendor", "model", "mgmtIp", "virtualIpCount"] }
    ]
  },
  {
    category: "storage",
    items: [
      { type: "san-array", requiredMetaFields: ["vendor", "model", "protocol", "capacityTb", "mgmtIp"] },
      { type: "nas-array", requiredMetaFields: ["vendor", "model", "protocol", "capacityTb", "mgmtIp"] }
    ]
  }
];

const LEGACY_TYPE_ALIASES = {
  "physical-server": {
    category: "compute",
    type: "physical-server",
    requiredMetaFields: ["hostname", "vendor", "model", "cpuSockets", "cpuCores", "memoryGb", "mgmtIp", "osType", "osVersion", "powerState"]
  },
  "hypervisor-appliance": {
    category: "compute",
    type: "hypervisor-appliance",
    requiredMetaFields: ["platform", "version", "managementIp"]
  }
};

const CATALOG_MAP = OBJECT_CATALOG.reduce((accumulator, category) => {
  for (const item of category.items) {
    accumulator[item.type] = {
      category: category.category,
      ...item
    };
  }
  return accumulator;
}, {});

for (const [legacyType, legacySchema] of Object.entries(LEGACY_TYPE_ALIASES)) {
  CATALOG_MAP[legacyType] = legacySchema;
}

module.exports = {
  CATALOG_MAP,
  OBJECT_CATALOG
};
