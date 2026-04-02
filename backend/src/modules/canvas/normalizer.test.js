const test = require("node:test");
const assert = require("node:assert/strict");
const { normalizeCanvasPayload } = require("./normalizer");

test("normalizes legacy server payload into bare-metal-server object", () => {
  const canvas = normalizeCanvasPayload({
    servers: [
      {
        id: "legacy-1",
        hostname: "erp-01",
        vendor: "Dell",
        model: "R760",
        osType: "Linux",
        socketCount: 2,
        cpuCores: 32,
        memoryGb: 256,
        ipAddresses: [{ type: "service", address: "10.0.0.10" }]
      }
    ]
  });

  assert.equal(canvas.objects.length, 1);
  assert.equal(canvas.objects[0].type, "bare-metal-server");
  assert.equal(canvas.objects[0].category, "compute");
  assert.equal(canvas.objects[0].meta.cpuSockets, 2);
});

test("normalizes legacy hypervisor appliance into virtualization-host object", () => {
  const canvas = normalizeCanvasPayload({
    objects: [
      {
        id: "hv-1",
        type: "hypervisor-appliance",
        name: "vCenter",
        meta: {
          version: "8.0",
          platform: "VMware vSphere"
        }
      }
    ]
  });

  assert.equal(canvas.objects[0].type, "virtualization-host");
  assert.equal(canvas.objects[0].meta.hypervisorType, "vmware_esxi");
  assert.equal(canvas.objects[0].meta.datastoreCount, 0);
  assert.deepEqual(canvas.objects[0].meta.virtualMachines, []);
});

test("keeps typed object payload as objects array", () => {
  const canvas = normalizeCanvasPayload({
    objects: [
      {
        id: "obj-1",
        type: "l3-switch",
        category: "network",
        name: "Core Switch",
        status: "ready",
        meta: {
          vendor: "Cisco",
          model: "9500",
          mgmtIp: "10.1.0.1",
          routingMode: "dynamic"
        }
      }
    ]
  });

  assert.equal(canvas.objects.length, 1);
  assert.equal(canvas.objects[0].type, "l3-switch");
  assert.equal(canvas.objects[0].category, "network");
});
