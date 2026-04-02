const { randomUUID } = require("node:crypto");
const { normalizeEdge } = require("./edge-normalizer");

function normalizeLegacyServer(input) {
  return {
    id: input.id || randomUUID(),
    type: "bare-metal-server",
    category: "compute",
    name: String(input.primaryLabel || input.bizName || input.hostname || "Bare Metal Server").trim() || "Bare Metal Server",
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
      ipAddresses: Array.isArray(input.ipAddresses)
        ? input.ipAddresses.map((entry) => ({
            type: String(entry.type || "").trim(),
            address: String(entry.address || "").trim()
          }))
        : []
    },
    createdAt: input.createdAt || new Date().toISOString()
  };
}

function normalizeLegacyHypervisor(input) {
  return {
    id: input.id || randomUUID(),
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

function normalizeObject(input) {
  if (!input.type) {
    return normalizeLegacyServer(input);
  }

  if (input.type === "physical-server") {
    return normalizeLegacyServer(input);
  }

  if (input.type === "hypervisor-appliance") {
    return normalizeLegacyHypervisor(input);
  }

  return {
    id: input.id || randomUUID(),
    type: String(input.type || "object").trim() || "object",
    category: String(input.category || "").trim(),
    name: String(input.name || "Object").trim() || "Object",
    status: String(input.status || "ready").trim() || "ready",
    position: {
      x: Number(input.position?.x ?? 96),
      y: Number(input.position?.y ?? 96)
    },
    meta: input.meta && typeof input.meta === "object" ? input.meta : {},
    createdAt: input.createdAt || new Date().toISOString()
  };
}

function normalizeCanvasPayload(payload) {
  if (Array.isArray(payload.objects)) {
    return {
      objects: payload.objects.map(normalizeObject),
      edges: Array.isArray(payload.edges) ? payload.edges.map(normalizeEdge) : []
    };
  }

  if (Array.isArray(payload.servers)) {
    return {
      objects: payload.servers.map(normalizeLegacyServer),
      edges: []
    };
  }

  return { objects: [], edges: [] };
}

function validateCanvasPayload(payload) {
  if (!payload || (!Array.isArray(payload.objects) && !Array.isArray(payload.servers))) {
    return "objects array is required";
  }

  const canvas = normalizeCanvasPayload(payload);
  for (const item of canvas.objects) {
    if (!item.type || !item.name) {
      return "every object requires type and name";
    }
  }

  return null;
}

module.exports = {
  normalizeCanvasPayload,
  validateCanvasPayload
};
