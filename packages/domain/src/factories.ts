import { randomUUID } from "node:crypto";
import type { DigitalTwinEntity } from "./entities.ts";

function createBaseEntity(type: DigitalTwinEntity["type"], name: string, attributes: Record<string, unknown>) {
  return {
    id: randomUUID(),
    type,
    name,
    attributes
  } satisfies DigitalTwinEntity;
}

export function createZone(input: { name: string }) {
  return createBaseEntity("Zone", input.name, {
    purpose: input.name
  });
}

export function createPhysicalServer(input: { name: string; os: string }) {
  return createBaseEntity("PhysicalServer", input.name, {
    os: input.os
  });
}
