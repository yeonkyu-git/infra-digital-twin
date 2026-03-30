export const entityTypes = [
  "Zone",
  "Platform",
  "PhysicalServer",
  "SimpliVityNode",
  "ESXiHost",
  "VMwareCluster",
  "Datastore",
  "PhysicalSwitch",
  "PhysicalPort",
  "VirtualSwitch",
  "PortGroup",
  "VM",
  "BackupPolicy",
  "RecoveryPoint"
] as const;

export type EntityType = (typeof entityTypes)[number];

export interface DigitalTwinEntity<TType extends EntityType = EntityType> {
  id: string;
  type: TType;
  name: string;
  attributes: Record<string, unknown>;
}
