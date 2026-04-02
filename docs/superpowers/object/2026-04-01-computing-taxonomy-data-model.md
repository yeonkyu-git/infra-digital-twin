# Computing Taxonomy Data Model

Date: 2026-04-01
Scope: `Computing` domain only
Status: target relational model proposal

## 1. Purpose

This document translates the computing taxonomy instruction into a concrete relational data model.

It covers only these three compute object types:

- `bare_metal_server`
- `virtualization_host`
- `container_host`

It intentionally excludes:

- `hci_node`
- `virtual_machine`
- `datastore`
- `pod`
- `namespace`
- role-only taxonomy such as `db-server`, `was-server`, `batch-server`

These are treated as future extensions or attributes rather than first-class compute types in the current slice.

## 2. Important Note About Current Runtime

The current running application does **not** use this relational model yet.

Current runtime persistence:

- frontend/backed canvas app
- SQLite
- single JSON payload stored as `objects + edges`

This document describes the **target relational model** for future database evolution, not the current runtime schema.

## 3. Modeling Principles

1. Compute object types are split by schema difference, not by business role.
2. Common compute fields live in shared tables.
3. Type-specific fields live in dedicated detail tables.
4. Relationships are first-class records.
5. Workload role and profile remain attributes, not separate object types.

## 4. Recommended Table List

The recommended table set is:

- `objects`
- `computing_nodes`
- `bare_metal_server_details`
- `virtualization_host_details`
- `container_host_details`
- `object_relationships`

## 5. Table Responsibilities

### 5.1 `objects`

Top-level shared entity for any canvas object.

Recommended columns:

- `id` `uuid` primary key
- `domain` `text` not null
- `object_type` `text` not null
- `name` `text` not null
- `description` `text`
- `status` `text` not null
- `site` `text`
- `room` `text`
- `rack` `text`
- `position_u` `integer`
- `vendor` `text`
- `model` `text`
- `serial_number` `text`
- `management_ip` `inet`
- `primary_ip` `inet`
- `environment` `text`
- `owner_team` `text`
- `ha_role` `text`
- `tags` `jsonb` not null default `'[]'::jsonb`
- `canvas_x` `integer`
- `canvas_y` `integer`
- `canvas_w` `integer`
- `canvas_h` `integer`
- `created_at` `timestamptz` not null default `now()`
- `updated_at` `timestamptz` not null default `now()`

Why this table exists:

- keeps top-level identity stable
- supports future cross-domain expansion
- separates shared metadata from compute-specific attributes

### 5.2 `computing_nodes`

Shared compute fields used by all three compute types.

Recommended columns:

- `object_id` `uuid` primary key references `objects(id)` on delete cascade
- `hostname` `text` not null
- `cpu_socket_count` `integer`
- `cpu_core_count` `integer` not null
- `cpu_thread_count` `integer`
- `memory_gb` `integer` not null
- `local_storage_gb` `integer`
- `nic_count` `integer`
- `hba_count` `integer`
- `os_type` `text` not null
- `os_version` `text` not null
- `firmware_version` `text`
- `bios_version` `text`
- `power_state` `text`
- `workload_role` `text`
- `profile` `text`

Why this table exists:

- shared hardware and OS attributes stay in one place
- detail tables remain smaller and type-specific

### 5.3 `bare_metal_server_details`

Fields only relevant to physical standalone servers.

Recommended columns:

- `object_id` `uuid` primary key references `objects(id)` on delete cascade
- `raid_type` `text`
- `boot_mode` `text`
- `gpu_count` `integer`
- `gpu_model` `text`
- `local_disk_layout` `text`
- `os_install_type` `text`

Do not store here:

- hypervisor fields
- container platform fields

### 5.4 `virtualization_host_details`

Fields only relevant to hypervisor hosts.

Recommended columns:

- `object_id` `uuid` primary key references `objects(id)` on delete cascade
- `hypervisor_type` `text` not null
- `hypervisor_version` `text` not null
- `cluster_name` `text` not null
- `management_platform` `text`
- `vm_count` `integer`
- `virtual_switch_summary` `text`
- `datastore_access_summary` `text`
- `storage_protocol` `text`
- `ha_enabled` `boolean`
- `drs_enabled` `boolean`
- `live_migration_enabled` `boolean`
- `uplink_mapping` `jsonb` not null default `'{}'::jsonb`

### 5.5 `container_host_details`

Fields only relevant to Kubernetes or container platform nodes.

Recommended columns:

- `object_id` `uuid` primary key references `objects(id)` on delete cascade
- `kubernetes_distribution` `text` not null
- `kubernetes_version` `text` not null
- `cluster_name` `text` not null
- `node_role` `text` not null
- `container_runtime` `text` not null
- `pod_capacity` `integer`
- `current_pod_count` `integer`
- `cni_type` `text`
- `csi_summary` `text`
- `labels_json` `jsonb` not null default `'{}'::jsonb`
- `taints_json` `jsonb` not null default `'[]'::jsonb`
- `node_pool` `text`
- `ingress_enabled` `boolean`

### 5.6 `object_relationships`

Relationship table for physical/logical links and architecture paths.

Recommended columns:

- `id` `uuid` primary key
- `source_object_id` `uuid` not null references `objects(id)` on delete cascade
- `target_object_id` `uuid` not null references `objects(id)` on delete cascade
- `relationship_type` `text` not null
- `source_interface_name` `text`
- `target_interface_name` `text`
- `link_speed` `text`
- `path_type` `text`
- `status` `text`
- `metadata_json` `jsonb` not null default `'{}'::jsonb`
- `created_at` `timestamptz` not null default `now()`
- `updated_at` `timestamptz` not null default `now()`

Typical relationship types:

- `physical_link`
- `management_link`
- `data_path`
- `storage_access`
- `protected_by`
- `fronted_by`
- `cluster_member`

## 6. PK / FK / UK Guidance

Primary keys:

- `objects.id`
- each detail table uses `object_id` as both PK and FK
- `object_relationships.id`

Foreign keys:

- `computing_nodes.object_id -> objects.id`
- `bare_metal_server_details.object_id -> objects.id`
- `virtualization_host_details.object_id -> objects.id`
- `container_host_details.object_id -> objects.id`
- `object_relationships.source_object_id -> objects.id`
- `object_relationships.target_object_id -> objects.id`

Recommended unique constraints:

- `objects(domain, object_type, name)` optional if names must be unique within a domain/type
- `objects(serial_number)` optional if source data quality is trusted

Recommended check constraints:

- `objects.domain = 'computing'` for this slice if compute-only table partitioning is desired
- `object_type` limited to allowed enum-like values
- `source_object_id <> target_object_id`

## 7. Enum / Lookup Suggestions

Recommended enum-like domains:

### `object_type`

- `bare_metal_server`
- `virtualization_host`
- `container_host`

### `status`

- `normal`
- `warning`
- `critical`
- `unknown`
- `offline`

### `power_state`

- `on`
- `off`
- `standby`
- `unknown`

### `ha_role`

- `standalone`
- `active`
- `standby`
- `primary`
- `secondary`

### `hypervisor_type`

- `vmware_esxi`
- `hyper_v`
- `kvm`
- `nutanix_ahv`
- `other`

### `node_role`

- `control_plane`
- `worker`
- `infra`
- `edge`

### `container_runtime`

- `containerd`
- `cri_o`
- `docker`
- `other`

### `environment`

- `prod`
- `dev`
- `test`
- `staging`
- `dr`

## 8. PostgreSQL DDL Draft

```sql
create table objects (
  id uuid primary key,
  domain text not null,
  object_type text not null,
  name text not null,
  description text,
  status text not null,
  site text,
  room text,
  rack text,
  position_u integer,
  vendor text,
  model text,
  serial_number text,
  management_ip inet,
  primary_ip inet,
  environment text,
  owner_team text,
  ha_role text,
  tags jsonb not null default '[]'::jsonb,
  canvas_x integer,
  canvas_y integer,
  canvas_w integer,
  canvas_h integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table computing_nodes (
  object_id uuid primary key references objects(id) on delete cascade,
  hostname text not null,
  cpu_socket_count integer,
  cpu_core_count integer not null,
  cpu_thread_count integer,
  memory_gb integer not null,
  local_storage_gb integer,
  nic_count integer,
  hba_count integer,
  os_type text not null,
  os_version text not null,
  firmware_version text,
  bios_version text,
  power_state text,
  workload_role text,
  profile text
);

create table bare_metal_server_details (
  object_id uuid primary key references objects(id) on delete cascade,
  raid_type text,
  boot_mode text,
  gpu_count integer,
  gpu_model text,
  local_disk_layout text,
  os_install_type text
);

create table virtualization_host_details (
  object_id uuid primary key references objects(id) on delete cascade,
  hypervisor_type text not null,
  hypervisor_version text not null,
  cluster_name text not null,
  management_platform text,
  vm_count integer,
  virtual_switch_summary text,
  datastore_access_summary text,
  storage_protocol text,
  ha_enabled boolean,
  drs_enabled boolean,
  live_migration_enabled boolean,
  uplink_mapping jsonb not null default '{}'::jsonb
);

create table container_host_details (
  object_id uuid primary key references objects(id) on delete cascade,
  kubernetes_distribution text not null,
  kubernetes_version text not null,
  cluster_name text not null,
  node_role text not null,
  container_runtime text not null,
  pod_capacity integer,
  current_pod_count integer,
  cni_type text,
  csi_summary text,
  labels_json jsonb not null default '{}'::jsonb,
  taints_json jsonb not null default '[]'::jsonb,
  node_pool text,
  ingress_enabled boolean
);

create table object_relationships (
  id uuid primary key,
  source_object_id uuid not null references objects(id) on delete cascade,
  target_object_id uuid not null references objects(id) on delete cascade,
  relationship_type text not null,
  source_interface_name text,
  target_interface_name text,
  link_speed text,
  path_type text,
  status text,
  metadata_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (source_object_id <> target_object_id)
);
```

## 9. Index Recommendations

Recommended indexes:

```sql
create index idx_objects_domain_type on objects(domain, object_type);
create index idx_objects_environment on objects(environment);
create index idx_objects_site_rack on objects(site, rack);
create index idx_computing_nodes_hostname on computing_nodes(hostname);
create index idx_virtualization_host_cluster on virtualization_host_details(cluster_name);
create index idx_container_host_cluster on container_host_details(cluster_name);
create index idx_relationships_source on object_relationships(source_object_id);
create index idx_relationships_target on object_relationships(target_object_id);
create index idx_relationships_type on object_relationships(relationship_type);
```

## 10. JSONB Usage Decision

Recommended JSONB fields:

- `objects.tags`
- `virtualization_host_details.uplink_mapping`
- `container_host_details.labels_json`
- `container_host_details.taints_json`
- `object_relationships.metadata_json`

Why JSONB is acceptable here:

- these attributes are sparse or shape-flexible
- they are not good candidates for strict fixed columns yet
- they support gradual refinement without schema churn

Why not overuse JSONB:

- core identity and validation fields still belong in first-class columns
- compute taxonomy should remain queryable and type-safe

## 11. Nullable Guidance

Should be non-null:

- `objects.domain`
- `objects.object_type`
- `objects.name`
- `objects.status`
- `computing_nodes.hostname`
- `computing_nodes.cpu_core_count`
- `computing_nodes.memory_gb`
- `computing_nodes.os_type`
- `computing_nodes.os_version`
- all type discriminator fields such as:
  - `virtualization_host_details.hypervisor_type`
  - `virtualization_host_details.hypervisor_version`
  - `virtualization_host_details.cluster_name`
  - `container_host_details.kubernetes_distribution`
  - `container_host_details.kubernetes_version`
  - `container_host_details.cluster_name`
  - `container_host_details.node_role`
  - `container_host_details.container_runtime`

Can be nullable:

- rack placement info
- vendor/model/serial if source discovery is incomplete
- optional GPU, RAID, CSI, CNI, datastore summary fields

## 12. Sample Inserts

```sql
insert into objects (
  id, domain, object_type, name, status, site, rack, vendor, model, management_ip, primary_ip, environment, owner_team
) values (
  '11111111-1111-1111-1111-111111111111',
  'computing',
  'bare_metal_server',
  'ERP Bare Metal 01',
  'normal',
  'DC-SEOUL-1',
  'RACK-A12',
  'Dell',
  'R760',
  '10.10.0.11',
  '10.10.1.11',
  'prod',
  'infra-platform'
);

insert into computing_nodes (
  object_id, hostname, cpu_socket_count, cpu_core_count, cpu_thread_count, memory_gb, nic_count, os_type, os_version, power_state, workload_role, profile
) values (
  '11111111-1111-1111-1111-111111111111',
  'erp-bm-01',
  2,
  32,
  64,
  256,
  4,
  'Linux',
  'RHEL 9.4',
  'on',
  'db',
  'general'
);

insert into bare_metal_server_details (
  object_id, raid_type, boot_mode, gpu_count, local_disk_layout, os_install_type
) values (
  '11111111-1111-1111-1111-111111111111',
  'RAID10',
  'UEFI',
  0,
  '2x960GB SSD',
  'manual'
);

insert into objects (
  id, domain, object_type, name, status, site, rack, vendor, model, management_ip, environment, owner_team
) values (
  '22222222-2222-2222-2222-222222222222',
  'computing',
  'virtualization_host',
  'ESXi Host 01',
  'normal',
  'DC-SEOUL-1',
  'RACK-B03',
  'HPE',
  'DL380',
  '10.20.0.21',
  'prod',
  'virtualization'
);

insert into computing_nodes (
  object_id, hostname, cpu_socket_count, cpu_core_count, cpu_thread_count, memory_gb, nic_count, hba_count, os_type, os_version, power_state, workload_role, profile
) values (
  '22222222-2222-2222-2222-222222222222',
  'esxi-01',
  2,
  48,
  96,
  512,
  6,
  2,
  'VMware ESXi',
  '8.0',
  'on',
  'virtualization',
  'vmware'
);

insert into virtualization_host_details (
  object_id, hypervisor_type, hypervisor_version, cluster_name, management_platform, vm_count, virtual_switch_summary, datastore_access_summary, storage_protocol, ha_enabled, drs_enabled, live_migration_enabled
) values (
  '22222222-2222-2222-2222-222222222222',
  'vmware_esxi',
  '8.0',
  'PROD-ESXI-CLUSTER',
  'vCenter',
  74,
  '2x vDS / 8 uplinks',
  'PROD-DS01, PROD-DS02',
  'FC',
  true,
  true,
  true
);

insert into objects (
  id, domain, object_type, name, status, site, rack, vendor, model, management_ip, environment, owner_team
) values (
  '33333333-3333-3333-3333-333333333333',
  'computing',
  'container_host',
  'K8S Worker 01',
  'normal',
  'DC-SEOUL-1',
  'RACK-C07',
  'Lenovo',
  'SR650',
  '10.30.0.31',
  'prod',
  'container-platform'
);

insert into computing_nodes (
  object_id, hostname, cpu_socket_count, cpu_core_count, cpu_thread_count, memory_gb, nic_count, os_type, os_version, power_state, workload_role, profile
) values (
  '33333333-3333-3333-3333-333333333333',
  'k8s-worker-01',
  2,
  24,
  48,
  128,
  4,
  'Linux',
  'RHEL CoreOS 4.16',
  'on',
  'platform',
  'worker'
);

insert into container_host_details (
  object_id, kubernetes_distribution, kubernetes_version, cluster_name, node_role, container_runtime, pod_capacity, current_pod_count, cni_type, csi_summary, labels_json, taints_json, node_pool, ingress_enabled
) values (
  '33333333-3333-3333-3333-333333333333',
  'openshift',
  '4.16',
  'PROD-OCP',
  'worker',
  'cri_o',
  110,
  52,
  'OVN-Kubernetes',
  'Ceph RBD',
  '{"zone":"a","pool":"worker"}'::jsonb,
  '[]'::jsonb,
  'worker-a',
  false
);
```

## 13. Final Recommendation

The best first relational design is:

- one shared `objects` table
- one shared `computing_nodes` table
- one detail table per compute type
- one explicit relationship table

This keeps the taxonomy stable, queryable, and extensible without collapsing back into a single large sparse table.
