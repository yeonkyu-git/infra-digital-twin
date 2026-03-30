export const relationshipTypes = [
  "contains",
  "hosts",
  "correspondsTo",
  "belongsTo",
  "uses",
  "attachesTo",
  "connectsTo",
  "protects",
  "produces"
] as const;

export type RelationshipType = (typeof relationshipTypes)[number];

export interface DigitalTwinRelationship<TType extends RelationshipType = RelationshipType> {
  from: string;
  to: string;
  type: TType;
}
