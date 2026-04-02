function getMeta(item) {
  return item?.meta && typeof item.meta === "object" ? item.meta : {};
}

export function isVirtualizationHost(item) {
  return item?.type === "virtualization-host";
}

export function getVirtualizationBadges(item) {
  if (!isVirtualizationHost(item)) {
    return [];
  }

  const meta = getMeta(item);
  return [
    `VM ${Number(meta.vmCount ?? 0)}`,
    `DS ${Number(meta.datastoreCount ?? meta.datastores?.length ?? 0)}`,
    `vSW ${Number(meta.vSwitchCount ?? meta.virtualSwitches?.length ?? 0)}`
  ];
}

export function getVirtualizationGroups(item) {
  const meta = getMeta(item);
  const virtualMachines = Array.isArray(meta.virtualMachines) ? meta.virtualMachines : [];
  const datastores = Array.isArray(meta.datastores) ? meta.datastores : [];
  const virtualSwitches = Array.isArray(meta.virtualSwitches) ? meta.virtualSwitches : [];

  return [
    {
      key: "vms",
      label: "VMs",
      count: Number(meta.vmCount ?? virtualMachines.length),
      items: virtualMachines
    },
    {
      key: "datastores",
      label: "Datastores",
      count: Number(meta.datastoreCount ?? datastores.length),
      items: datastores
    },
    {
      key: "vswitches",
      label: "vSwitches",
      count: Number(meta.vSwitchCount ?? virtualSwitches.length),
      items: virtualSwitches
    }
  ];
}

export function getVirtualizationSummary(item) {
  const meta = getMeta(item);
  return {
    managementIp: meta.managementIp || "Unassigned",
    status: meta.status || "healthy",
    hypervisor: meta.hypervisorType || "hypervisor",
    version: meta.hypervisorVersion || "version",
    clusterName: meta.clusterName || "cluster",
    utilization: meta.utilizationSummary || "No utilization summary"
  };
}
