import assert from "node:assert/strict";
import test from "node:test";

import {
  buildInternalTopologyModel,
  createInternalTopologyItem,
  deleteInternalTopologyItem,
  renderInternalTopologyOverlay,
  updateInternalTopologyAssignment
} from "./internal-topology.js";

function createHost(meta = {}) {
  return {
    id: "host-1",
    name: "esxi-01",
    type: "virtualization-host",
    meta: {
      hostname: "esxi-01",
      ...meta
    }
  };
}

test("buildInternalTopologyModel keeps virtualization groups in a stable order", () => {
  const model = buildInternalTopologyModel(
    createHost({
      virtualMachines: [{ id: "vm-app-01", name: "vm-app-01" }],
      datastores: [{ id: "ds-prod-01", name: "datastore-prod-01" }],
      virtualSwitches: [{ id: "vsw-1", name: "vSwitch0" }],
      portGroups: [{ id: "pg-prod", name: "PG-PROD" }],
      vmDisks: [{ id: "disk-1", label: "Hard disk 1" }],
      uplinks: [{ id: "uplink-1", name: "Uplink 1" }]
    }),
    {
      selectedGroupKey: "datastores",
      selectedItemId: "ds-prod-01",
      expertMode: false
    }
  );

  assert.deepEqual(model.groups.map((group) => group.key), [
    "vms",
    "datastores",
    "vswitches",
    "portGroups",
    "vmDisks",
    "uplinks"
  ]);
  assert.equal(model.groups[1].expanded, true);
  assert.equal(model.groups[1].items[0].label, "datastore-prod-01");
});

test("renderInternalTopologyOverlay shows actionable VM detail", () => {
  const html = renderInternalTopologyOverlay(
    createHost({
      virtualMachines: [
        {
          id: "vm-app-01",
          name: "vm-app-01",
          guestOsType: "Linux",
          guestOsVersion: "RHEL 9.4",
          powerState: "on",
          vcpuCount: 4,
          memoryGb: 16,
          ipAddresses: [{ type: "service", address: "10.10.20.11" }],
          diskIds: ["disk-1"],
          portGroupRefs: ["pg-prod-app"]
        }
      ],
      vmDisks: [{ id: "disk-1", vmId: "vm-app-01", label: "Hard disk 1", sizeGb: 80, datastoreId: "ds-prod-01" }],
      datastores: [{ id: "ds-prod-01", name: "datastore-prod-01" }],
      virtualSwitches: [{ id: "vsw-1", name: "vSwitch0" }],
      portGroups: [{ id: "pg-prod-app", name: "PG-PROD-APP", virtualSwitchId: "vsw-1" }]
    }),
    {
      selectedGroupKey: "vms",
      selectedItemId: "vm-app-01",
      expertMode: false
    }
  );

  assert.match(html, /VM Detail/);
  assert.match(html, /Attach Port Group/);
  assert.match(html, /Add Disk/);
  assert.match(html, /PG-PROD-APP/);
  assert.match(html, /Hard disk 1/);
});

test("createInternalTopologyItem can add VM, datastore, vSwitch, Port Group, disk, and uplink entries", () => {
  const host = createHost({
    virtualMachines: [],
    datastores: [],
    virtualSwitches: [],
    portGroups: [],
    vmDisks: [],
    uplinks: []
  });

  const createdVm = createInternalTopologyItem(host, "vms");
  const createdDatastore = createInternalTopologyItem(host, "datastores");
  const createdSwitch = createInternalTopologyItem(host, "vswitches");
  const createdPortGroup = createInternalTopologyItem(host, "portGroups", {
    parentId: createdSwitch.selectedItemId
  });
  const createdDisk = createInternalTopologyItem(host, "vmDisks", {
    parentId: createdVm.selectedItemId
  });
  const createdUplink = createInternalTopologyItem(host, "uplinks", {
    parentId: createdSwitch.selectedItemId
  });

  assert.equal(host.meta.virtualMachines.length, 1);
  assert.equal(host.meta.datastores.length, 1);
  assert.equal(host.meta.virtualSwitches.length, 1);
  assert.equal(host.meta.portGroups.length, 1);
  assert.equal(host.meta.vmDisks.length, 1);
  assert.equal(host.meta.uplinks.length, 1);
  assert.equal(host.meta.portGroups[0].virtualSwitchId, createdSwitch.selectedItemId);
  assert.equal(host.meta.vmDisks[0].vmId, createdVm.selectedItemId);
  assert.equal(host.meta.uplinks[0].virtualSwitchId, createdSwitch.selectedItemId);
  assert.ok(createdPortGroup.selectedItemId);
  assert.ok(createdDisk.selectedItemId);
  assert.ok(createdUplink.selectedItemId);
});

test("updateInternalTopologyAssignment links VM to Port Group", () => {
  const host = createHost({
    virtualMachines: [{ id: "vm-app-01", name: "vm-app-01", portGroupRefs: [] }],
    portGroups: [{ id: "pg-prod-app", name: "PG-PROD-APP", virtualSwitchId: "vsw-1" }],
    virtualSwitches: [{ id: "vsw-1", name: "vSwitch0", portGroupIds: ["pg-prod-app"] }],
    vmDisks: [],
    datastores: [],
    uplinks: []
  });

  updateInternalTopologyAssignment(host, {
    sourceGroupKey: "vms",
    sourceItemId: "vm-app-01",
    relation: "portGroup",
    targetId: "pg-prod-app"
  });

  assert.deepEqual(host.meta.virtualMachines[0].portGroupRefs, ["pg-prod-app"]);
});

test("updateInternalTopologyAssignment links disk to datastore", () => {
  const host = createHost({
    virtualMachines: [{ id: "vm-app-01", name: "vm-app-01", diskIds: ["disk-1"] }],
    vmDisks: [{ id: "disk-1", vmId: "vm-app-01", label: "Hard disk 1", datastoreId: "" }],
    datastores: [{ id: "ds-prod-01", name: "datastore-prod-01", consumerDiskIds: [] }],
    portGroups: [],
    virtualSwitches: [],
    uplinks: []
  });

  updateInternalTopologyAssignment(host, {
    sourceGroupKey: "vmDisks",
    sourceItemId: "disk-1",
    relation: "datastore",
    targetId: "ds-prod-01"
  });

  assert.equal(host.meta.vmDisks[0].datastoreId, "ds-prod-01");
  assert.deepEqual(host.meta.datastores[0].consumerDiskIds, ["disk-1"]);
});

test("updateInternalTopologyAssignment links Port Group to vSwitch", () => {
  const host = createHost({
    virtualMachines: [],
    vmDisks: [],
    datastores: [],
    portGroups: [{ id: "pg-prod-app", name: "PG-PROD-APP", virtualSwitchId: "" }],
    virtualSwitches: [{ id: "vsw-1", name: "vSwitch0", portGroupIds: [] }],
    uplinks: []
  });

  updateInternalTopologyAssignment(host, {
    sourceGroupKey: "portGroups",
    sourceItemId: "pg-prod-app",
    relation: "vSwitch",
    targetId: "vsw-1"
  });

  assert.equal(host.meta.portGroups[0].virtualSwitchId, "vsw-1");
  assert.deepEqual(host.meta.virtualSwitches[0].portGroupIds, ["pg-prod-app"]);
});

test("deleteInternalTopologyItem removes the selected item and clears dependent references", () => {
  const host = createHost({
    virtualMachines: [
      {
        id: "vm-app-01",
        name: "vm-app-01",
        portGroupRefs: ["pg-prod-app"],
        diskIds: ["disk-1"]
      }
    ],
    vmDisks: [{ id: "disk-1", vmId: "vm-app-01", datastoreId: "ds-prod-01" }],
    datastores: [{ id: "ds-prod-01", name: "datastore-prod-01", consumerVmIds: ["vm-app-01"], consumerDiskIds: ["disk-1"] }],
    virtualSwitches: [{ id: "vsw-1", name: "vSwitch0", portGroupIds: ["pg-prod-app"], uplinkIds: ["uplink-1"] }],
    portGroups: [{ id: "pg-prod-app", name: "PG-PROD-APP", virtualSwitchId: "vsw-1" }],
    uplinks: [{ id: "uplink-1", name: "Uplink 1", virtualSwitchId: "vsw-1" }]
  });

  const result = deleteInternalTopologyItem(host, "pg-prod-app");

  assert.equal(result.selectedGroupKey, "portGroups");
  assert.equal(result.selectedItemId, null);
  assert.equal(host.meta.portGroups.length, 0);
  assert.deepEqual(host.meta.virtualMachines[0].portGroupRefs, []);
  assert.deepEqual(host.meta.virtualSwitches[0].portGroupIds, []);
});
