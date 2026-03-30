import { runTests } from "vitest";

await import("../src/entities.test.ts");
await import("../src/schemas.test.ts");

const success = await runTests();

if (!success) {
  process.exitCode = 1;
}
