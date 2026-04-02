# Infra TA Object Taxonomy Design

## Summary

This document defines the infrastructure-TA object taxonomy for the digital twin canvas.

The goal is to create a maintainable, explicit object model that can support:

- a left-side object library
- canvas-based topology design
- a type-aware right-side inspector
- portable persistence in the backend
- future extension without collapsing into a single generic object blob

This taxonomy is intentionally limited to **infrastructure TA scope**.

It does not cover:

- business applications
- end-user service workflows
- non-infrastructure business process modeling

## Scope

### In Scope

- physical infrastructure objects
- compute, virtualization, network, storage objects
- backup and DR objects directly tied to infrastructure design
- operations and monitoring objects where they are part of infra architecture
- typed relations between infra objects

### Out of Scope

- business application domain objects
- workflow automation objects
- general enterprise document management
- CMDB-scale freeform asset ingestion

## Design Principles

1. Every object on canvas must have an explicit `category` and `type`.
2. The taxonomy must be stable enough for code generation and form rendering.
3. Object families must map cleanly to maintainable frontend and backend modules.
4. Domain data and canvas placement must be separated.
5. Type-specific fields must be explicit, not inferred from labels.
6. Relations must be first-class objects, not hidden inside arbitrary metadata.

## Modeling Rules

### Core Object Shape

Every domain object should follow this shape:

```json
{
  "id": "obj_xxx",
  "category": "compute",
  "type": "physical-server",
  "name": "ERP-01",
  "status": "running",
  "description": "",
  "tags": [],
  "owner": "",
  "criticality": "medium",
  "domainData": {}
}
```

### Canvas Node Shape

Canvas placement should be stored separately from the domain object:

```json
{
  "id": "node_xxx",
  "objectId": "obj_xxx",
  "x": 320,
  "y": 180,
  "groupId": null
}
```

### Relation Shape

Relations should be explicit records:

```json
{
  "id": "rel_xxx",
  "type": "connects-to",
  "fromObjectId": "obj_a",
  "toObjectId": "obj_b",
  "properties": {}
}
```

## Top-Level Categories

The infrastructure TA taxonomy should use these top-level categories:

- `facility`
- `compute`
- `virtualization`
- `network`
- `security`
- `storage`
- `backup-dr`
- `operations`

These are the recommended first-class categories for the next phase.

## Category Breakdown

### 1. Facility

Facility objects model physical placement and containment.

#### Types

- `site`
- `building`
- `room`
- `row`
- `rack`
- `pdu`
- `ups`

#### Example Required Fields

##### `site`

- `code`
- `region`

##### `rack`

- `rackNumber`
- `uHeight`
- `locationCode`

##### `pdu`

- `vendor`
- `model`
- `capacityAmp`

#### Main Relations

- `contains`
- `mounted-in`
- `powered-by`

### 2. Compute

Compute covers physical compute hardware.

#### Types

- `physical-server`
- `blade-server`
- `gpu-server`
- `management-controller`

#### Example Required Fields

##### `physical-server`

- `hostname`
- `vendor`
- `model`
- `cpuSockets`
- `memoryGb`
- `mgmtIp`

#### Optional Fields

- `serialNumber`
- `os`
- `osVersion`
- `powerState`
- `rackUnitStart`
- `rackUnitHeight`

#### Main Relations

- `contains`
- `mounted-in`
- `connected-to`
- `hosts`
- `managed-by`

### 3. Virtualization

Virtualization is separated from physical compute so the model stays explicit.

#### Types

- `hypervisor-host`
- `vmware-cluster`
- `virtual-switch`
- `distributed-virtual-switch`
- `port-group`
- `virtual-machine`
- `virtual-nic`

#### Example Required Fields

##### `hypervisor-host`

- `hostname`
- `hypervisor`
- `version`
- `mgmtIp`

##### `vmware-cluster`

- `platform`
- `haEnabled`
- `drsEnabled`

##### `virtual-machine`

- `guestOs`
- `cpuCores`
- `memoryGb`

#### Optional Fields

- `license`
- `maintenanceMode`
- `clusterId`
- `datastoreIds`
- `powerState`

#### Main Relations

- `member-of`
- `runs-on`
- `uses`
- `attached-to`
- `connects-to`

### 4. Network

Network objects should be explicit and operationally realistic.

#### Types

- `l2-switch`
- `l3-switch`
- `l4-switch`
- `router`
- `load-balancer`
- `network-port`
- `vlan`
- `vrf`
- `port-channel`

#### Example Required Fields

##### `l2-switch`

- `vendor`
- `model`
- `mgmtIp`
- `portCount`

##### `l3-switch`

- `vendor`
- `model`
- `mgmtIp`
- `routingMode`

##### `l4-switch`

- `vendor`
- `model`
- `mgmtIp`
- `virtualIpCount`

##### `network-port`

- `deviceId`
- `name`
- `speed`

##### `vlan`

- `vlanId`
- `name`

#### Optional Fields

- `stackId`
- `uplinkCount`
- `asn`
- `vrfIds`
- `poolCount`
- `listenerCount`
- `allowedVlans`
- `lacpGroupId`

#### Main Relations

- `contains`
- `member-of`
- `connects-to`
- `routes-to`
- `maps-to`

### 5. Security

Security devices are their own category because they often cross compute, network, and platform boundaries.

#### Types

- `firewall`
- `security-zone`
- `security-policy`

#### Example Required Fields

##### `firewall`

- `vendor`
- `model`
- `mgmtIp`
- `mode`

##### `security-zone`

- `name`
- `trustLevel`

#### Optional Fields

- `zonePairs`
- `ruleSetRef`
- `throughputGbps`
- `haMode`

#### Main Relations

- `filters`
- `protects`
- `contains`
- `connects-to`

### 6. Storage

Storage must be more detailed than a single generic storage object.

#### Types

- `san-array`
- `nas-array`
- `storage-controller`
- `lun`
- `volume`
- `share`
- `datastore`

#### Example Required Fields

##### `san-array`

- `vendor`
- `model`
- `protocol`
- `capacityTb`
- `mgmtIp`

##### `nas-array`

- `vendor`
- `model`
- `protocol`
- `capacityTb`
- `mgmtIp`

##### `lun`

- `arrayId`
- `name`
- `sizeGb`
- `protocol`

##### `share`

- `arrayId`
- `name`
- `protocol`
- `exportPath`

##### `datastore`

- `name`
- `backendType`
- `sizeGb`

#### Optional Fields

- `controllerCount`
- `raidLevel`
- `snapshotSupport`
- `replicationMode`
- `hostGroupId`
- `thinProvisioned`
- `quotaGb`
- `nfsOptions`

#### Main Relations

- `contains`
- `backed-by`
- `presents-to`
- `mounted-by`
- `uses`

### 7. Backup / DR

This category is limited to infrastructure-side resilience design.

#### Types

- `backup-server`
- `backup-policy`
- `replication-policy`
- `dr-site`

#### Example Required Fields

##### `backup-server`

- `vendor`
- `product`
- `mgmtIp`

##### `backup-policy`

- `schedule`
- `retentionDays`

##### `replication-policy`

- `mode`
- `targetSite`

#### Main Relations

- `protects`
- `replicates-to`
- `backs-up`

### 8. Operations

Operations should only include infra-operational tooling that affects architecture visibility.

#### Types

- `monitoring-server`
- `log-server`
- `bastion`
- `management-platform`

#### Example Required Fields

##### `monitoring-server`

- `product`
- `mgmtIp`

##### `bastion`

- `hostname`
- `mgmtIp`

#### Main Relations

- `monitors`
- `manages`
- `collects-from`

## Recommended First Implementation Slice

The full taxonomy should be documented now, but implementation should start with these object families:

### Phase 1 Library

- `physical-server`
- `vmware-cluster`
- `virtual-machine`
- `l2-switch`
- `l3-switch`
- `l4-switch`
- `firewall`
- `load-balancer`
- `san-array`
- `nas-array`
- `datastore`
- `vlan`

### Deferred But Defined

- `rack`
- `pdu`
- `ups`
- `storage-controller`
- `lun`
- `share`
- `vrf`
- `port-channel`
- `backup-policy`
- `monitoring-server`

## Relation Catalog

The first relation catalog should include:

- `contains`
- `mounted-in`
- `member-of`
- `connected-to`
- `runs-on`
- `hosts`
- `uses`
- `backed-by`
- `presents-to`
- `mounted-by`
- `filters`
- `protects`
- `routes-to`
- `maps-to`
- `replicates-to`
- `monitors`

## Maintainability Guidance

This taxonomy should directly shape the code structure.

### Frontend

Recommended separation:

- `src/catalog`
- `src/domain`
- `src/canvas`
- `src/inspector`
- `src/relations`
- `src/services`

Object field definitions should live in schema-like files, not inside render code.

### Backend

Recommended separation:

- `modules/catalog`
- `modules/objects`
- `modules/nodes`
- `modules/relations`
- `modules/canvas`
- `modules/validation`

Normalization and validation must be schema-driven per type, not open-ended metadata blobs forever.

## Conclusion

The infrastructure TA scope should use a typed object taxonomy that extends beyond simple `Computing / Network / Storage`, while still remaining focused on infra architecture.

The next implementation should not jump straight into adding all objects ad hoc.

It should proceed in this order:

1. encode this taxonomy into maintainable catalog/schema files
2. separate domain object data from canvas node placement
3. add first-phase object families to the library and inspector
4. introduce typed relations between objects
