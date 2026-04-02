import { OBJECT_CATALOG, getCatalogMap } from "../catalog/object-catalog.js";

export const TYPE_REGISTRY = getCatalogMap();
export { OBJECT_CATALOG };

const LEGACY_TYPE_ALIASES = {
  "physical-server": "bare-metal-server",
  "hypervisor-appliance": "virtualization-host"
};

function canonicalizeObjectType(type) {
  return LEGACY_TYPE_ALIASES[type] || type;
}

export function createDefaultObject(type, position, existingObjects) {
  const canonicalType = canonicalizeObjectType(type);
  const registry = TYPE_REGISTRY[canonicalType];
  const index = existingObjects.filter((item) => item.type === canonicalType).length + 1;

  return {
    id: crypto.randomUUID(),
    type: canonicalType,
    category: registry.category,
    name: `${registry.label} ${index}`,
    status: registry.statusDefault,
    position,
    meta: structuredClone(registry.defaults.meta),
    createdAt: new Date().toISOString()
  };
}

export function normalizeLegacyServer(input) {
  return {
    id: input.id || crypto.randomUUID(),
    type: "bare-metal-server",
    category: "compute",
    name: input.primaryLabel || input.bizName || input.hostname || "Bare Metal Server",
    status: "running",
    position: {
      x: Number(input.position?.x ?? 96),
      y: Number(input.position?.y ?? 96)
    },
    meta: {
      hostname: String(input.hostname || "").trim(),
      cpuSockets: Number(input.socketCount ?? input.cpuSockets ?? 2),
      cpuCores: Number(input.cpuCores ?? 0),
      cpuThreads: Number(input.cpuThreads ?? Math.max(Number(input.cpuCores ?? 0), 0)),
      memoryGb: Number(input.memoryGb ?? 0),
      nicCount: Number(input.nicCount ?? 0),
      osType: String(input.osType || "Linux").trim() || "Linux",
      osVersion: String(input.osVersion || "").trim(),
      powerState: String(input.powerState || "on").trim() || "on",
      vendor: String(input.vendor || "").trim(),
      model: String(input.model || "").trim(),
      managementIp: String(input.mgmtIp || input.managementIp || "").trim(),
      workloadRole: String(input.workloadRole || "").trim(),
      profile: String(input.profile || "general").trim() || "general",
      ipAddresses: Array.isArray(input.ipAddresses) && input.ipAddresses.length
        ? input.ipAddresses.map((entry) => ({
            type: String(entry.type || "").trim(),
            address: String(entry.address || "").trim()
          }))
        : [{ type: "service", address: "" }]
    },
    createdAt: input.createdAt || new Date().toISOString()
  };
}

function normalizeLegacyHypervisor(input) {
  return {
    id: input.id || crypto.randomUUID(),
    type: "virtualization-host",
    category: "compute",
    name: String(input.name || "Virtualization Host").trim() || "Virtualization Host",
    status: String(input.status || "running").trim() || "running",
    position: {
      x: Number(input.position?.x ?? 96),
      y: Number(input.position?.y ?? 96)
    },
    meta: {
      hostname: String(input.meta?.hostname || input.hostname || input.name || "").trim(),
      hypervisorType: "vmware_esxi",
      hypervisorVersion: String(input.meta?.version || input.meta?.hypervisorVersion || input.version || "").trim(),
      clusterName: String(input.meta?.clusterName || "").trim(),
      status: String(input.meta?.status || "healthy").trim() || "healthy",
      vendor: String(input.meta?.vendor || "").trim(),
      model: String(input.meta?.model || "").trim(),
      managementIp: String(input.meta?.managementIp || input.meta?.mgmtIp || "").trim(),
      cpuSockets: Number(input.meta?.cpuSockets ?? 2),
      cpuCores: Number(input.meta?.cpuCores ?? 0),
      memoryGb: Number(input.meta?.memoryGb ?? 0),
      nicCount: Number(input.meta?.nicCount ?? 0),
      hbaCount: Number(input.meta?.hbaCount ?? 0),
      vmCount: Number(input.meta?.vmCount ?? 0),
      poweredOnVmCount: Number(input.meta?.poweredOnVmCount ?? 0),
      templateCount: Number(input.meta?.templateCount ?? 0),
      utilizationSummary: String(input.meta?.utilizationSummary || "").trim(),
      vSwitchCount: Number(input.meta?.vSwitchCount ?? 0),
      portGroupCount: Number(input.meta?.portGroupCount ?? 0),
      uplinkSummary: String(input.meta?.uplinkSummary || "").trim(),
      physicalUplinkMappingSummary: String(input.meta?.physicalUplinkMappingSummary || "").trim(),
      datastoreCount: Number(input.meta?.datastoreCount ?? 0),
      datastoreTypeSummary: String(input.meta?.datastoreTypeSummary || "").trim(),
      totalCapacityTb: Number(input.meta?.totalCapacityTb ?? 0),
      freeCapacityTb: Number(input.meta?.freeCapacityTb ?? 0),
      datastoreAccessSummary: String(input.meta?.datastoreAccessSummary || "").trim(),
      virtualSwitchSummary: String(input.meta?.virtualSwitchSummary || "").trim(),
      managementPlatform: String(input.meta?.platform || input.meta?.managementPlatform || "vCenter").trim(),
      virtualMachines: Array.isArray(input.meta?.virtualMachines) ? input.meta.virtualMachines : [],
      datastores: Array.isArray(input.meta?.datastores) ? input.meta.datastores : [],
      virtualSwitches: Array.isArray(input.meta?.virtualSwitches) ? input.meta.virtualSwitches : [],
      portGroups: Array.isArray(input.meta?.portGroups) ? input.meta.portGroups : [],
      uplinks: Array.isArray(input.meta?.uplinks) ? input.meta.uplinks : []
    },
    createdAt: input.createdAt || new Date().toISOString()
  };
}

export function normalizeObject(input) {
  if (!input.type) {
    return normalizeLegacyServer(input);
  }

  if (input.type === "physical-server") {
    return normalizeLegacyServer(input);
  }

  if (input.type === "hypervisor-appliance") {
    return normalizeLegacyHypervisor(input);
  }

  const canonicalType = canonicalizeObjectType(input.type);
  if (!TYPE_REGISTRY[canonicalType]) {
    return null;
  }

  const registry = TYPE_REGISTRY[canonicalType];
  return {
    id: input.id || crypto.randomUUID(),
    type: canonicalType,
    category: input.category || registry.category,
    name: String(input.name || registry.label).trim() || registry.label,
    status: String(input.status || registry.statusDefault).trim() || registry.statusDefault,
    position: {
      x: Number(input.position?.x ?? 96),
      y: Number(input.position?.y ?? 96)
    },
    meta: {
      ...structuredClone(registry.defaults.meta),
      ...(input.meta || {})
    },
    createdAt: input.createdAt || new Date().toISOString()
  };
}

export function getObjectRegistry(type) {
  const canonicalType = canonicalizeObjectType(type);
  return TYPE_REGISTRY[canonicalType] || TYPE_REGISTRY["bare-metal-server"];
}

export function getObjectTitle(item) {
  const canonicalType = canonicalizeObjectType(item.type);

  if (canonicalType === "bare-metal-server" || canonicalType === "virtualization-host" || canonicalType === "container-host") {
    return item.meta.hostname || item.name;
  }

  return item.name;
}

export function getObjectMetaLine(item) {
  const canonicalType = canonicalizeObjectType(item.type);

  if (canonicalType === "bare-metal-server") {
    const ip = item.meta.ipAddresses?.find((entry) => entry.type === "service")?.address || item.meta.ipAddresses?.[0]?.address || "IP unassigned";
    return `${item.meta.cpuSockets} Socket · ${item.meta.cpuCores} Core · ${item.meta.memoryGb} GB · ${ip}`;
  }

  if (canonicalType === "virtualization-host") {
    return `${item.meta.hypervisorType || "hypervisor"} · ${item.meta.hypervisorVersion || "version"} · ${item.meta.clusterName || "cluster"}`;
  }

  if (canonicalType === "container-host") {
    return `${item.meta.kubernetesDistribution || "kubernetes"} · ${item.meta.kubernetesVersion || "version"} · ${item.meta.clusterName || "cluster"} · ${item.meta.nodeRole || "node"}`;
  }

  if (item.type === "san-array" || item.type === "nas-array") {
    return `${item.meta.protocol || "-"} · ${item.meta.capacityTb || 0} TB`;
  }

  if (item.type === "l2-switch" || item.type === "l3-switch" || item.type === "l4-switch") {
    return `${item.meta.vendor || "-"} · ${item.meta.mgmtIp || "IP unassigned"}`;
  }

  if (item.type === "firewall" || item.type === "load-balancer") {
    return `${item.meta.vendor || "-"} · ${item.meta.mgmtIp || "IP unassigned"}`;
  }

  return item.category || "";
}
