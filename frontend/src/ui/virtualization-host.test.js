import test from "node:test";
import assert from "node:assert/strict";
import { getVirtualizationBadges, getVirtualizationGroups } from "./virtualization-host.js";

test("getVirtualizationBadges returns compact VM, DS, vSW badges", () => {
  const badges = getVirtualizationBadges({
    type: "virtualization-host",
    meta: {
      vmCount: 12,
      datastoreCount: 3,
      vSwitchCount: 2
    }
  });

  assert.deepEqual(badges, ["VM 12", "DS 3", "vSW 2"]);
});

test("getVirtualizationGroups builds summary groups for overlay", () => {
  const groups = getVirtualizationGroups({
    meta: {
      virtualMachines: [{ name: "vm-app-01" }, { name: "vm-db-01" }],
      datastores: [{ name: "datastore-prod-01" }],
      virtualSwitches: [{ name: "vSwitch0" }, { name: "vSwitch1" }]
    }
  });

  assert.equal(groups.length, 3);
  assert.equal(groups[0].label, "VMs");
  assert.equal(groups[0].count, 2);
  assert.equal(groups[1].label, "Datastores");
  assert.equal(groups[2].label, "vSwitches");
});
