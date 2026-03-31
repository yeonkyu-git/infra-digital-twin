# Infra Digital Twin Object Catalog

## Summary

This spec defines the next-phase object catalog for the infrastructure digital twin. The model is hierarchical, type-driven, and explicit about each object subtype so the product can support design-time topology without collapsing into a generic CMDB.

The clarified requirements for this phase are:

- hierarchical object catalog
- ESXi as a `PhysicalServer` leaf with role/OS metadata
- deeper infrastructure taxonomy across server, network, storage, cable, and related objects
- SQLite as the local database for now
- explicit object schemas per type and subtype

## Scope

### In Scope

- canonical object hierarchy
- base object schema
- specialized schemas for the first supported categories
- relationship types and their directionality
- ESXi nested design model
- SQLite-first persistence guidance
- PostgreSQL migration notes for later

### Out of Scope

- runtime sync with live infrastructure
- automatic discovery from VMware or hardware APIs
- policy execution or remediation
- visual UI implementation details

## Design Principles

1. Every canvas object must map to a typed entity.
2. Type and subtype must be explicit, not inferred from labels.
3. Parent-child containment is separate from semantic relationships.
4. ESXi is modeled as a `PhysicalServer` leaf with role/OS metadata, not as a standalone entity type.
5. The initial persistence layer should be simple enough for local development but portable to PostgreSQL later.

## Hierarchical Object Catalog

### Level 1 Categories

The catalog is organized into top-level categories:

- `site`
- `compute`
- `network`
- `storage`
- `cable`
- `virtualization`
- `platform`
- `policy`
- `documentation`

### Level 2 Subtypes

Each category contains explicit subtypes.

#### `site`

- `site`
- `building`
- `room`
- `rack`
- `row`

#### `compute`

- `server`
- `blade`
- `hypervisor-host`
- `management-controller`

#### `network`

- `switch`
- `router`
- `firewall`
- `load-balancer`
- `port`
- `vlan`
- `vrf`
- `port-channel`

#### `storage`

- `storage-array`
- `storage-controller`
- `datastore`
- `lun`
- `volume`
- `share`

#### `cable`

- `cable`
- `fiber-patch`
- `copper-patch`
- `power-cord`

#### `virtualization`

- `esxi-context`
- `vmware-cluster`
- `virtual-switch`
- `distributed-virtual-switch`
- `port-group`
- `vm`
- `vm-nic`

#### `platform`

- `platform`
- `environment`
- `zone`

#### `policy`

- `backup-policy`
- `retention-policy`
- `availability-policy`

#### `documentation`

- `note`
- `attachment`
- `reference-link`

### Catalog Rule

An object must always be addressable as:

- `category`
- `subtype`
- optional `role` or `variant`

Example:

- `compute / server / physical`
- `compute / server / esxi`
- `network / switch / leaf`
- `storage / datastore / vmfs`

This keeps the catalog stable while still allowing design-specific specialization.

## ESXi Nested Design Model

ESXi is not a standalone entity type. It is represented as a `PhysicalServer` leaf with `role: esxi` and `os: ESXi`, and that leaf unlocks contextual virtualization branches under the host.

### Containment Model

- `server` contains the ESXi-role physical server leaf
- the ESXi-selected context exposes:
  - `virtual-switch`
  - `distributed-virtual-switch`
  - `port-group`
  - `vm`
  - `vm-nic`
  - host-level storage attachments

### Design Meaning

The physical server remains the root hardware object. When that server is assigned the ESXi role, the UI and data model should expose the virtualization subtree beneath it.

That subtree should be treated as a design workspace for:

- datastore attachment
- virtual network definition
- VM placement
- host-to-uplink traceability

### Important Constraint

ESXi should not replace the server object. It is a nested design context attached to the server. This avoids duplicating host identity and keeps physical and virtual traces connected.

## Base Object Schema

All objects inherit a common schema.

```json
{
  "id": "obj_123",
  "category": "compute",
  "subtype": "server",
  "role": "physical",
  "name": "esx-01",
  "description": "Primary ESXi host",
  "parentId": "rack_01",
  "properties": {},
  "status": "planned",
  "tags": ["production"],
  "createdAt": "2026-03-31T00:00:00Z",
  "updatedAt": "2026-03-31T00:00:00Z"
}
```

### Base Fields

- `id`: stable unique identifier
- `category`: top-level catalog category
- `subtype`: explicit object subtype
- `role`: optional specialization within a subtype
- `name`: human-readable label
- `description`: optional longer description
- `parentId`: optional containment parent
- `properties`: subtype-specific payload
- `status`: planned, drafted, approved, or retired
- `tags`: optional free-form labels
- `createdAt` / `updatedAt`: audit timestamps

### Schema Rules

- `properties` must be validated against the subtype schema.
- unknown keys should be rejected at the API boundary.
- `parentId` is for containment only.
- relationships between peers must use relationship records, not `parentId`.

## Specialized Schemas

The following schemas are the required first-pass examples. Each subtype should have an explicit definition.

### Physical Server

```json
{
  "category": "compute",
  "subtype": "server",
  "role": "physical",
  "properties": {
    "vendor": "HPE",
    "model": "ProLiant DL360",
    "serialNumber": "SN123",
    "hostname": "esx-01",
    "cpuSockets": 2,
    "memoryGb": 256,
    "mgmtIp": "10.10.10.11"
  }
}
```

### ESXi Host Context

```json
{
  "category": "virtualization",
  "subtype": "esxi-context",
  "properties": {
    "version": "8.0",
    "licenseMode": "standard",
    "hostState": "planned"
  }
}
```

Recommended semantics:

- parent is the physical server
- child objects under the selected context are virtualization design objects
- host-level network and storage attachments live here

### VMware Cluster

```json
{
  "category": "virtualization",
  "subtype": "vmware-cluster",
  "properties": {
    "haEnabled": true,
    "drsEnabled": true,
    "evcMode": null
  }
}
```

### Datastore

```json
{
  "category": "storage",
  "subtype": "datastore",
  "properties": {
    "storageType": "vmfs",
    "capacityGb": 2048,
    "freeGb": 1200,
    "backingType": "local",
    "backingRef": "volume_01"
  }
}
```

### Virtual Switch

```json
{
  "category": "virtualization",
  "subtype": "virtual-switch",
  "properties": {
    "switchType": "vSwitch",
    "mtu": 1500,
    "uplinkCount": 2
  }
}
```

### Port Group

```json
{
  "category": "virtualization",
  "subtype": "port-group",
  "properties": {
    "vlanId": 120,
    "trafficType": "vm-network",
    "promiscuousMode": false
  }
}
```

### VM

```json
{
  "category": "virtualization",
  "subtype": "vm",
  "properties": {
    "guestOs": "Windows Server 2022",
    "cpuCount": 4,
    "memoryGb": 16,
    "datastoreId": "datastore_01"
  }
}
```

### Network Port

```json
{
  "category": "network",
  "subtype": "port",
  "properties": {
    "portNumber": "1/0/24",
    "speedGbps": 10,
    "mode": "trunk",
    "allowedVlans": [10, 20, 30]
  }
}
```

### Cable

```json
{
  "category": "cable",
  "subtype": "cable",
  "properties": {
    "medium": "fiber",
    "connectorType": "LC",
    "lengthMeters": 3,
    "fromRef": "port_a",
    "toRef": "port_b"
  }
}
```

## Relationship Types

Relationships are separate from containment. They should be stored as typed edges.

### Core Relationship Types

- `contains`
- `belongsTo`
- `hosts`
- `attachedTo`
- `connectsTo`
- `cabledTo`
- `uses`
- `backedBy`
- `protectedBy`
- `dependsOn`
- `mapsTo`

### Directional Rules

- `contains` is parent to child.
- `belongsTo` is child to parent.
- `hosts` connects a container or infrastructure element to what it runs.
- `attachedTo` links logical consumers to ports, networks, or storage.
- `connectsTo` is symmetric unless a specific direction is needed for traceability.
- `cabledTo` represents physical cabling only.
- `mapsTo` is used when one model object corresponds to another layer.

### Required Examples

- `server contains an ESXi-role physical server leaf`
- `that ESXi context contains virtual-switch`
- `vm attachedTo port-group`
- `that ESXi context connectsTo network-port`
- `network-port cabledTo network-port`
- `vm uses datastore`
- `cluster uses datastore`
- `storage-array backedBy datastore`
- `port-group mapsTo vlan`

## SQLite-First Persistence Guidance

SQLite is acceptable for this phase and should be the default local database.

### Storage Approach

- use a small normalized schema for objects and relationships
- keep subtype-specific data in a structured `properties` column
- store `properties` as JSON text if needed, but validate it at the application layer
- keep foreign keys enabled
- use simple migration files that can also run against PostgreSQL later

### Suggested Tables

- `objects`
- `relationships`
- `object_tags`
- `attachments`
- `audit_events`

### SQLite Rules

- do not rely on SQLite-only behavior that will not migrate cleanly
- avoid schema coupling to rowid semantics
- enforce uniqueness at the app layer and with explicit constraints where possible
- treat JSON as an implementation detail, not the public contract

## PostgreSQL Migration Notes

The model should remain PostgreSQL-ready from the start.

### Compatibility Guidance

- prefer portable SQL types
- use UUIDs or stable text IDs consistently
- avoid SQLite-specific features in the core schema
- keep relationship tables normalized
- isolate JSON usage to subtype payloads and flexible metadata

### Likely Future Changes

- move `properties` to `JSONB`
- add stronger constraints and indexes for traversal
- add richer query support for relationship graph analysis
- support larger multi-project datasets and collaboration workloads

## Implementation Notes for the Next Phase

- the UI object rail should render by category and subtype
- the canvas should instantiate objects from catalog definitions, not ad hoc labels
- the inspector should render subtype-aware forms from schema metadata
- ESXi host expansion should be a contextual editor flow, not a separate object family
- physical and virtual network objects must stay traceable through explicit relationships

## Conclusion

The next-phase architecture should use a hierarchical, explicit object catalog with typed subtypes, an ESXi-role physical server leaf with contextual branches, and relationship-driven topology modeling. SQLite is sufficient for the current MVP stage, as long as the schema stays normalized and portable enough to migrate to PostgreSQL later without changing the object model.
