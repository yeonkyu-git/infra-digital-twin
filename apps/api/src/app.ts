import { createRequire } from "node:module";
import { existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { healthRoutes } from "./routes/health.ts";

function loadFastify() {
  const require = createRequire(import.meta.url);

  try {
    return require("fastify");
  } catch {
    let currentDir = dirname(fileURLToPath(import.meta.url));

    while (true) {
      const pnpmDir = join(currentDir, "node_modules", ".pnpm");
      if (existsSync(pnpmDir)) {
        for (const entry of readdirSync(pnpmDir, { withFileTypes: true })) {
          if (!entry.isDirectory() || !entry.name.startsWith("fastify@")) {
            continue;
          }

          const packageDir = join(pnpmDir, entry.name, "node_modules", "fastify");
          if (existsSync(packageDir)) {
            return require(packageDir);
          }
        }
      }

      const parentDir = dirname(currentDir);
      if (parentDir === currentDir) {
        break;
      }

      currentDir = parentDir;
    }

    throw new Error("Could not resolve fastify");
  }
}

const Fastify = loadFastify();

export function buildApp() {
  const app = Fastify();
  app.register(healthRoutes);
  return app;
}
