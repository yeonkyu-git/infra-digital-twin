# Virtualization Internal Domain Model

Date: 2026-04-01
Scope: `Virtualization Host` internal layer only
Status: target object + relation model proposal

## 1. Purpose

This document defines the internal object model that lives under a `virtualization_host`.

It exists to answer one specific problem:

- `VM`, `Datastore`, `vSwitch`, `PortGroup`, `Disk`, and `Uplink` all have their own attributes
- these objects also have relationships to one another
- but they must not overload the main physical equipment canvas

So this document separates:

1. main canvas physical equipment layer
2. virtualization host summary layer
3. virtualization internal object layer
4. expert relationship layer

## 2. Important Note About Current Runtime

The current runtime does **not** use a relational schema for virtualization internals yet.

Current runtime persistence:

- SQLite
- one JSON payload
- stored as `objects + edges`
- `virtualization-host` internals live inside `object.meta`

This document defines the **target internal domain model**.

It should first be applied inside the current JSON structure, then later moved into first-class tables if needed.

## 3. Core Modeling Principles

1. `virtualization_host` remains the only default virtualization node on the main canvas.
2. Internal virtualization objects are child resources, not main-canvas peer objects.
3. Attributes and relationships are modeled explicitly.
4. `VM`, `Datastore`, `vSwitch`, `PortGroup`, `Disk`, and `Uplink` each need their own schema.
5. Internal views follow progressive disclosure.
6. Expert relationship graphs are opt-in only.

## 4. Internal Object Taxonomy

Recommended child resource types under `virtualization_host`:

- `virtual_machine`
- `vm_disk`
- `datastore`
- `virtual_switch`
- `port_group`
- `uplink`

Optional later extensions:

- `snapshot`
- `template`
- `resource_pool`
- `distributed_switch`
- `host_physical_nic`

## 5. Object Responsibilities

### 5.1 `virtualization_host`

Top-level host that owns the internal virtualization inventory.

Recommended fields:

- `id`
- `name`
- `hostname`
- `hypervisor_type`
- `hypervisor_version`
- `cluster_name`
- `management_ip`
- `status`
- `cpu_socket_count`
- `cpu_core_count`
- `memory_gb`
- `nic_count`
- `hba_count`
- `vm_count`
- `powered_on_vm_count`
- `template_count`
- `datastore_count`
- `virtual_switch_count`
- `port_group_count`
- `uplink_summary`
- `datastore_type_summary`
- `datastore_access_summary`
- `total_capacity_tb`
- `free_capacity_tb`

Child collections:

- `virtual_machines[]`
- `datastores[]`
- `virtual_switches[]`
- `port_groups[]`
- `uplinks[]`

### 5.2 `virtual_machine`

Represents one guest VM running on the host.

Recommended fields:

- `id`
- `name`
- `guest_os_type`
- `guest_os_version`
- `power_state`
- `vm_role`
- `vcpu_count`
- `memory_gb`
- `ip_addresses[]`
- `nics[]`
- `disk_ids[]`
- `primary_port_group_id`
- `port_group_ids[]`
- `notes`

Recommended nested repeatables:

- `ip_addresses[]`
  - `type`
  - `address`
- `nics[]`
  - `name`
  - `mac_address`
  - `port_group_id`
  - `ip_addresses[]`

### 5.3 `vm_disk`

Represents one virtual disk attached to a VM.

Recommended fields:

- `id`
- `vm_id`
- `label`
- `disk_type`
- `size_gb`
- `provisioning_type`
- `datastore_id`
- `controller_type`
- `unit_number`
- `mount_hint`
- `storage_policy`

Why `vm_disk` should be separate:

- disks belong to a VM
- disks are physically/logically stored on a datastore
- disks need relation-level tracing

### 5.4 `datastore`

Represents a virtualization storage object used by the host and VMs.

Recommended fields:

- `id`
- `name`
- `type`
- `protocol`
- `capacity_tb`
- `free_tb`
- `used_tb`
- `storage_tier`
- `backend_storage_name`
- `access_mode`
- `cluster_scope`
- `status`

### 5.5 `virtual_switch`

Represents a virtual switching object on the host.

Recommended fields:

- `id`
- `name`
- `switch_type`
- `mtu`
- `uplink_ids[]`
- `port_group_ids[]`
- `notes`

### 5.6 `port_group`

Represents a logical network segment attached to a vSwitch.

Recommended fields:

- `id`
- `name`
- `virtual_switch_id`
- `vlan_id`
- `port_binding`
- `security_policy`
- `teaming_policy`
- `active_uplink_ids[]`
- `standby_uplink_ids[]`
- `network_purpose`

### 5.7 `uplink`

Represents a virtual-to-physical uplink mapping point.

Recommended fields:

- `id`
- `name`
- `physical_nic_name`
- `speed`
- `duplex`
- `target_device_name`
- `target_interface_name`
- `status`

## 6. Required Relationships

These relationships should be first-class concepts.

### 6.1 VM and Network

- `virtual_machine --connected_to--> port_group`
- `port_group --belongs_to--> virtual_switch`
- `virtual_switch --uplinks_to--> uplink`

Meaning:

- VM NIC joins a Port Group
- Port Group belongs to a vSwitch
- vSwitch exits through one or more uplinks

### 6.2 VM and Storage

- `virtual_machine --has_disk--> vm_disk`
- `vm_disk --stored_on--> datastore`
- `virtualization_host --accesses--> datastore`

Meaning:

- each VM disk should be traceable to a datastore
- host-level datastore access remains separate from VM-level consumption

### 6.3 Host Internal Ownership

- `virtualization_host --owns--> virtual_machine`
- `virtualization_host --owns--> datastore`
- `virtualization_host --owns--> virtual_switch`
- `virtualization_host --owns--> port_group`
- `virtualization_host --owns--> uplink`

These ownership links do not need to be shown on the main canvas.

## 7. Relationship Table Guidance

Recommended relationship types:

- `owns`
- `connected_to`
- `belongs_to`
- `uplinks_to`
- `has_disk`
- `stored_on`
- `accesses`

Recommended relationship record shape:

- `id`
- `source_id`
- `target_id`
- `relationship_type`
- `source_resource_type`
- `target_resource_type`
- `status`
- `metadata`

Example metadata:

- VM NIC name
- Port Group adapter binding
- disk controller slot
- storage policy
- path notes

## 8. Recommended JSON Runtime Shape

For the current app, the cleanest near-term shape is:

```json
{
  "type": "virtualization-host",
  "meta": {
    "hostname": "esxi-01",
    "hypervisorType": "vmware_esxi",
    "hypervisorVersion": "8.0 U3",
    "clusterName": "cluster-prod-01",
    "managementIp": "10.10.10.21",
    "vmCount": 12,
    "datastoreCount": 3,
    "vSwitchCount": 2,
    "virtualMachines": [],
    "vmDisks": [],
    "datastores": [],
    "virtualSwitches": [],
    "portGroups": [],
    "uplinks": [],
    "internalRelations": []
  }
}
```

Recommended internal child shapes:

```json
{
  "virtualMachines": [
    {
      "id": "vm-1",
      "name": "vm-app-01",
      "guestOsType": "Linux",
      "guestOsVersion": "RHEL 9.4",
      "powerState": "on",
      "vmRole": "app",
      "vcpuCount": 4,
      "memoryGb": 16,
      "ipAddresses": [
        { "type": "service", "address": "10.10.20.11" }
      ],
      "nics": [
        {
          "name": "Network adapter 1",
          "macAddress": "00:50:56:aa:bb:cc",
          "portGroupId": "pg-prod-app"
        }
      ],
      "diskIds": ["disk-1", "disk-2"]
    }
  ],
  "vmDisks": [
    {
      "id": "disk-1",
      "vmId": "vm-1",
      "label": "Hard disk 1",
      "sizeGb": 80,
      "provisioningType": "thin",
      "datastoreId": "ds-prod-01"
    }
  ],
  "datastores": [
    {
      "id": "ds-prod-01",
      "name": "datastore-prod-01",
      "type": "VMFS",
      "protocol": "FC",
      "capacityTb": 18,
      "freeTb": 6
    }
  ],
  "virtualSwitches": [
    {
      "id": "vsw-0",
      "name": "vSwitch0",
      "switchType": "standard",
      "mtu": 1500,
      "uplinkIds": ["uplink-0", "uplink-1"],
      "portGroupIds": ["pg-mgmt", "pg-vmotion"]
    }
  ],
  "portGroups": [
    {
      "id": "pg-prod-app",
      "name": "PG-PROD-APP",
      "virtualSwitchId": "vsw-1",
      "vlanId": 120
    }
  ],
  "uplinks": [
    {
      "id": "uplink-0",
      "name": "Uplink 1",
      "physicalNicName": "vmnic0",
      "speed": "10G"
    }
  ],
  "internalRelations": [
    {
      "id": "rel-1",
      "sourceId": "vm-1",
      "targetId": "pg-prod-app",
      "relationshipType": "connected_to"
    },
    {
      "id": "rel-2",
      "sourceId": "disk-1",
      "targetId": "ds-prod-01",
      "relationshipType": "stored_on"
    }
  ]
}
```

## 9. UI Layer Rule

The UI should expose these in layers.

### Level A: Host Summary

Shown on main canvas node:

- `VM n`
- `DS n`
- `vSW n`

### Level B: Group Summary

Shown in internal topology:

- `가상 머신`
- `데이터스토어`
- `가상 스위치`

### Level C: Object List

Shown after clicking a group:

- VM list
- datastore list
- vSwitch list

### Level D: Object Detail

Shown in secondary detail panel or sub-drawer:

- VM full attributes
- datastore full attributes
- vSwitch full attributes
- port group full attributes
- disk full attributes

### Level E: Expert Relation View

Shown only in expert mode:

- `VM -> PortGroup`
- `PortGroup -> vSwitch`
- `vSwitch -> Uplink`
- `VM -> Disk -> Datastore`

This must remain opt-in.

## 10. Recommended Implementation Order

The safest order is:

1. add `vmDisks`, `portGroups`, and `internalRelations` to runtime shape
2. add child schemas for `virtualMachine`, `datastore`, `virtualSwitch`
3. add VM detail panel
4. add datastore detail panel
5. add vSwitch / Port Group detail panel
6. add relation rendering for expert mode
7. add editing workflows for VM disk to datastore mapping

## 11. Non-Goals

Do not:

- move `VM` or `Datastore` onto the main equipment canvas by default
- show all internal links immediately
- collapse VM, disk, network, and storage into one giant flat object
- treat relationship inference as a UI-only concern

## 12. Final Recommendation

The right next step is:

- keep `virtualization_host` as the visible parent
- model internal objects explicitly
- model internal relationships explicitly
- expose them gradually through drill-down

The minimum robust domain set is:

- `virtual_machine`
- `vm_disk`
- `datastore`
- `virtual_switch`
- `port_group`
- `uplink`
- `internal_relations`

Without this split, virtualization detail will quickly become unmaintainable.
