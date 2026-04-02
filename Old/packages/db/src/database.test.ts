import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { eq } from "drizzle-orm";
import { createDatabase } from "./database.ts";
import { canvasDocuments, entities, projectProfiles, relationships } from "./schema.ts";

test("boots a local sqlite database and round-trips a design-first ESXi topology", async () => {
  const db = createDatabase();
  const profileId = randomUUID();
  const documentId = randomUUID();
  const serverId = randomUUID();
  const esxiContainerId = randomUUID();
  const datastoreId = randomUUID();
  const portGroupId = randomUUID();
  const vmId = randomUUID();

  await db.insert(projectProfiles)
    .values({
      id: profileId,
      slug: "demo",
      name: "Infrastructure Twin Demo",
      description: "Design-first infrastructure digital twin",
      workspaceType: "infrastructure-digital-twin",
      designPhase: "design-first",
      settings: JSON.stringify({
        entryPoint: "esxi"
      })
    })
    .run();

  const profile = await db.select().from(projectProfiles).where(eq(projectProfiles.slug, "demo")).get();
  if (!profile) {
    throw new Error("expected project profile to exist");
  }

  await db.insert(canvasDocuments)
    .values({
      id: documentId,
      projectProfileId: profile.id,
      title: "ESXi host design",
      documentData: JSON.stringify({
        focus: "physical-plus-virtual-topology"
      })
    })
    .run();

  const document = await db.select().from(canvasDocuments).where(eq(canvasDocuments.projectProfileId, profile.id)).get();
  if (!document) {
    throw new Error("expected canvas document to exist");
  }

  await db.insert(entities)
    .values({
      id: serverId,
      projectProfileId: profile.id,
      canvasDocumentId: document.id,
      category: "compute",
      subtype: "server",
      role: "physical",
      name: "esx-01",
      description: "Primary host",
      properties: JSON.stringify({
        vendor: "HPE",
        model: "ProLiant DL360"
      }),
      status: "planned",
      tags: JSON.stringify(["production"])
    })
    .run();

  await db.insert(entities)
    .values({
      id: esxiContainerId,
      projectProfileId: profile.id,
      canvasDocumentId: document.id,
      category: "virtualization",
      subtype: "esxi-container",
      name: "esx-01 virtualization workspace",
      description: "Nested virtualization design context under the host",
      parentId: serverId,
      properties: JSON.stringify({
        version: "8.0",
        licenseMode: "standard"
      }),
      status: "drafted",
      tags: JSON.stringify(["esxi", "host"])
    })
    .run();

  await db.insert(entities)
    .values({
      id: datastoreId,
      projectProfileId: profile.id,
      canvasDocumentId: document.id,
      category: "storage",
      subtype: "datastore",
      name: "ds01",
      description: "Primary VMFS datastore",
      parentId: esxiContainerId,
      properties: JSON.stringify({
        storageType: "vmfs",
        capacityGb: 2048
      }),
      status: "approved",
      tags: JSON.stringify(["shared"])
    })
    .run();

  await db.insert(entities)
    .values({
      id: portGroupId,
      projectProfileId: profile.id,
      canvasDocumentId: document.id,
      category: "virtualization",
      subtype: "port-group",
      name: "PG-Prod",
      description: "Production port group",
      parentId: esxiContainerId,
      properties: JSON.stringify({
        vlanId: 120,
        trafficType: "vm-network"
      }),
      status: "drafted",
      tags: JSON.stringify(["network"])
    })
    .run();

  await db.insert(entities)
    .values({
      id: vmId,
      projectProfileId: profile.id,
      canvasDocumentId: document.id,
      category: "virtualization",
      subtype: "vm",
      name: "app-01",
      description: "Application virtual machine",
      parentId: esxiContainerId,
      properties: JSON.stringify({
        guestOs: "Windows Server 2022",
        cpuCount: 4,
        memoryGb: 16
      }),
      status: "planned",
      tags: JSON.stringify(["application"])
    })
    .run();

  await db.insert(relationships)
    .values({
      id: randomUUID(),
      projectProfileId: profile.id,
      canvasDocumentId: document.id,
      sourceEntityId: serverId,
      targetEntityId: esxiContainerId,
      relationshipType: "contains",
      attributes: JSON.stringify({
        direction: "physical-to-virtual"
      })
    })
    .run();

  await db.insert(relationships)
    .values({
      id: randomUUID(),
      projectProfileId: profile.id,
      canvasDocumentId: document.id,
      sourceEntityId: esxiContainerId,
      targetEntityId: datastoreId,
      relationshipType: "contains",
      attributes: JSON.stringify({
        attachment: "host-level storage"
      })
    })
    .run();

  await db.insert(relationships)
    .values({
      id: randomUUID(),
      projectProfileId: profile.id,
      canvasDocumentId: document.id,
      sourceEntityId: esxiContainerId,
      targetEntityId: portGroupId,
      relationshipType: "contains",
      attributes: JSON.stringify({
        attachment: "virtual network"
      })
    })
    .run();

  await db.insert(relationships)
    .values({
      id: randomUUID(),
      projectProfileId: profile.id,
      canvasDocumentId: document.id,
      sourceEntityId: vmId,
      targetEntityId: datastoreId,
      relationshipType: "uses",
      attributes: JSON.stringify({
        purpose: "boot disk"
      })
    })
    .run();

  await db.insert(relationships)
    .values({
      id: randomUUID(),
      projectProfileId: profile.id,
      canvasDocumentId: document.id,
      sourceEntityId: vmId,
      targetEntityId: portGroupId,
      relationshipType: "attachedTo",
      attributes: JSON.stringify({
        purpose: "guest network"
      })
    })
    .run();

  const relationCount = await db.select().from(relationships).all();
  assert.equal(relationCount.length, 5);
});
