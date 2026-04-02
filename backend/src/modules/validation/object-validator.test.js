const test = require("node:test");
const assert = require("node:assert/strict");
const { validateObject } = require("./object-validator");

test("accepts valid bare-metal-server object", () => {
  const error = validateObject({
    type: "bare-metal-server",
    name: "ERP Server",
    meta: {
      hostname: "erp-01",
      cpuSockets: 2,
      cpuCores: 32,
      memoryGb: 256,
      nicCount: 4,
      osType: "Linux",
      osVersion: "9.4",
      powerState: "on"
    }
  });

  assert.equal(error, null);
});

test("accepts legacy compute aliases", () => {
  const physicalServerError = validateObject({
    type: "physical-server",
    name: "Legacy Server",
    meta: {
      hostname: "legacy-01",
      vendor: "Dell",
      model: "R760",
      cpuSockets: 2,
      cpuCores: 32,
      memoryGb: 256,
      mgmtIp: "10.0.0.11",
      osType: "Linux",
      osVersion: "9.4",
      powerState: "on"
    }
  });

  const hypervisorError = validateObject({
    type: "hypervisor-appliance",
    name: "vCenter",
    meta: {
      platform: "VMware vSphere",
      version: "8.0",
      managementIp: "10.0.9.10"
    }
  });

  assert.equal(physicalServerError, null);
  assert.equal(hypervisorError, null);
});

test("rejects unknown object type", () => {
  const error = validateObject({
    type: "unknown-box",
    name: "Mystery",
    meta: {}
  });

  assert.match(error, /unknown-box/);
});

test("rejects missing required storage field", () => {
  const error = validateObject({
    type: "san-array",
    name: "SAN",
    meta: {
      vendor: "Dell",
      model: "PowerStore",
      protocol: "FC",
      capacityTb: 48
    }
  });

  assert.match(error, /mgmtIp/);
});

test("accepts valid virtualization-host and container-host objects", () => {
  const virtualizationError = validateObject({
    type: "virtualization-host",
    name: "ESXi-01",
    meta: {
      hostname: "esxi-01",
      hypervisorType: "vmware_esxi",
      hypervisorVersion: "8.0",
      clusterName: "Prod-Cluster",
      cpuSockets: 2,
      cpuCores: 48,
      memoryGb: 512,
      nicCount: 6
    }
  });

  const containerError = validateObject({
    type: "container-host",
    name: "k8s-worker-01",
    meta: {
      hostname: "k8s-worker-01",
      kubernetesDistribution: "kubernetes",
      kubernetesVersion: "1.30",
      clusterName: "prod-k8s",
      nodeRole: "worker",
      containerRuntime: "containerd",
      cpuCores: 16,
      memoryGb: 128,
      osType: "Linux",
      osVersion: "9.4"
    }
  });

  assert.equal(virtualizationError, null);
  assert.equal(containerError, null);
});
