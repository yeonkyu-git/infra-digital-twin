import { describe, expect, it } from "vitest";
import { createPhysicalServer, createZone } from "./factories.ts";

describe("domain factories", () => {
  it("creates a zone entity with logical-purpose metadata", () => {
    const zone = createZone({ name: "Production" });
    expect(zone.type).toBe("Zone");
    expect(zone.attributes.purpose).toBe("Production");
  });

  it("creates an ESXi-capable physical server", () => {
    const server = createPhysicalServer({ name: "esx-01", os: "ESXi" });
    expect(server.type).toBe("PhysicalServer");
    expect(server.attributes.os).toBe("ESXi");
  });
});
