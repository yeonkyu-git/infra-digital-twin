import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { validateTopology } from "./topology-validator.ts";

describe("topology validator", () => {
  it("flags a cluster without a datastore", () => {
    const result = validateTopology({
      entities: [
        {
          id: "cluster-1",
          type: "VMwareCluster",
          name: "Cluster 1",
          attributes: {}
        }
      ],
      relationships: []
    });

    assert.deepEqual(result, [
      {
        code: "cluster-missing-datastore",
        entityId: "cluster-1",
        message: "VMware cluster cluster-1 is missing a datastore relationship."
      }
    ]);
  });

  it("flags a VM without a port group", () => {
    const result = validateTopology({
      entities: [
        {
          id: "vm-1",
          type: "VM",
          name: "VM 1",
          attributes: {}
        }
      ],
      relationships: []
    });

    assert.deepEqual(
      result.some((issue) =>
        issue.code === "vm-missing-port-group" &&
        issue.entityId === "vm-1" &&
        issue.message === "VM vm-1 is missing a port group attachment."
      ),
      true
    );
  });

  it("flags an ESXi host without a physical uplink", () => {
    const result = validateTopology({
      entities: [
        {
          id: "host-1",
          type: "ESXiHost",
          name: "Host 1",
          attributes: {}
        }
      ],
      relationships: []
    });

    assert.deepEqual(
      result.some((issue) =>
        issue.code === "esxi-host-missing-physical-uplink" &&
        issue.entityId === "host-1" &&
        issue.message === "ESXi host host-1 is missing a physical uplink."
      ),
      true
    );
  });

  it("flags a VM without a backup policy", () => {
    const result = validateTopology({
      entities: [
        {
          id: "vm-2",
          type: "VM",
          name: "VM 2",
          attributes: {}
        }
      ],
      relationships: []
    });

    assert.deepEqual(
      result.some((issue) =>
        issue.code === "vm-missing-backup-policy" &&
        issue.entityId === "vm-2" &&
        issue.message === "VM vm-2 is missing a backup policy."
      ),
      true
    );
  });
});
