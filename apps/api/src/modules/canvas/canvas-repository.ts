import type { DigitalTwinEntity, DigitalTwinRelationship } from "@infra/domain";

export interface CanvasDocument {
  id: string;
  entities: DigitalTwinEntity[];
  relationships: DigitalTwinRelationship[];
}

export interface CanvasInput {
  entities: DigitalTwinEntity[];
  relationships: DigitalTwinRelationship[];
}

export interface CanvasRepository {
  load(id: string): Promise<CanvasDocument | null>;
  save(canvas: CanvasDocument): Promise<CanvasDocument>;
}
