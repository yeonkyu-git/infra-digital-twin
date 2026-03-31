import type { DigitalTwinEntity, DigitalTwinRelationship } from "@infra/domain";

export interface TopologyInput {
  entities: DigitalTwinEntity[];
  relationships: DigitalTwinRelationship[];
}

export interface TopologyIssue {
  code:
    | "cluster-missing-datastore"
    | "vm-missing-port-group"
    | "esxi-host-missing-physical-uplink"
    | "vm-missing-backup-policy";
  entityId: string;
  message: string;
}

function hasOutgoingRelationship(
  entityId: string,
  relationships: DigitalTwinRelationship[],
  targetEntityType: DigitalTwinEntity["type"],
  expectedType: DigitalTwinRelationship["type"],
  entitiesById: Map<string, DigitalTwinEntity>
) {
  return relationships.some((relationship) => {
    const target = entitiesById.get(relationship.to);
    return (
      relationship.from === entityId &&
      relationship.type === expectedType &&
      target?.type === targetEntityType
    );
  });
}

function hasIncomingRelationship(
  entityId: string,
  relationships: DigitalTwinRelationship[],
  sourceEntityType: DigitalTwinEntity["type"],
  expectedType: DigitalTwinRelationship["type"],
  entitiesById: Map<string, DigitalTwinEntity>
) {
  return relationships.some((relationship) => {
    const source = entitiesById.get(relationship.from);
    return (
      relationship.to === entityId &&
      relationship.type === expectedType &&
      source?.type === sourceEntityType
    );
  });
}

export function validateTopology(input: TopologyInput): TopologyIssue[] {
  const entitiesById = new Map(input.entities.map((entity) => [entity.id, entity]));
  const issues: TopologyIssue[] = [];

  for (const entity of input.entities) {
    if (entity.type === "VMwareCluster") {
      const hasDatastore = hasOutgoingRelationship(
        entity.id,
        input.relationships,
        "Datastore",
        "uses",
        entitiesById
      );

      if (!hasDatastore) {
        issues.push({
          code: "cluster-missing-datastore",
          entityId: entity.id,
          message: `VMware cluster ${entity.id} is missing a datastore relationship.`
        });
      }
    }

    if (entity.type === "VM") {
      const hasPortGroup = hasOutgoingRelationship(
        entity.id,
        input.relationships,
        "PortGroup",
        "attachesTo",
        entitiesById
      );

      if (!hasPortGroup) {
        issues.push({
          code: "vm-missing-port-group",
          entityId: entity.id,
          message: `VM ${entity.id} is missing a port group attachment.`
        });
      }

      const hasBackupPolicy = hasIncomingRelationship(
        entity.id,
        input.relationships,
        "BackupPolicy",
        "protects",
        entitiesById
      );

      if (!hasBackupPolicy) {
        issues.push({
          code: "vm-missing-backup-policy",
          entityId: entity.id,
          message: `VM ${entity.id} is missing a backup policy.`
        });
      }
    }

    if (entity.type === "ESXiHost") {
      const hasPhysicalUplink = hasOutgoingRelationship(
        entity.id,
        input.relationships,
        "PhysicalPort",
        "connectsTo",
        entitiesById
      );

      if (!hasPhysicalUplink) {
        issues.push({
          code: "esxi-host-missing-physical-uplink",
          entityId: entity.id,
          message: `ESXi host ${entity.id} is missing a physical uplink.`
        });
      }
    }
  }

  return issues;
}
