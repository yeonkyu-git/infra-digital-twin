import assert from "node:assert/strict";
import test from "node:test";
import { createPhysicalServer, createZone } from "./factories.ts";

test("creates a zone entity with logical-purpose metadata", () => {
  const zone = createZone({ name: "Production" });
  assert.equal(zone.type, "Zone");
  assert.equal(zone.attributes.purpose, "Production");
});

test("creates an ESXi-capable physical server", () => {
  const server = createPhysicalServer({ name: "esx-01", os: "ESXi" });
  assert.equal(server.type, "PhysicalServer");
  assert.equal(server.attributes.os, "ESXi");
});
