import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { existsSync, readdirSync } from "node:fs";
import { healthRoutes } from "./routes/health.ts";
import { canvasRoutes } from "./routes/canvas.ts";
import { aiRoutes } from "./routes/ai.ts";
import { CanvasService } from "./modules/canvas/canvas-service.ts";
import type { CanvasRepository } from "./modules/canvas/canvas-repository.ts";
import { FileCanvasRepository } from "./modules/canvas/file-canvas-repository.ts";
import { AiService } from "./modules/ai/ai-service.ts";
import type { AiProvider } from "./modules/ai/ai-service.ts";

const require = createRequire(import.meta.url);

function loadFastify() {
  try {
    return require("fastify");
  } catch {
    try {
      return require("../node_modules/.ignored/fastify");
    } catch {
      const rootPnpmDir = resolve(dirname(fileURLToPath(import.meta.url)), "../../../node_modules/.pnpm");
      if (existsSync(rootPnpmDir)) {
        const fastifyDir = readdirSync(rootPnpmDir).find((entry) => entry.startsWith("fastify@"));
        if (fastifyDir) {
          return require(join(rootPnpmDir, fastifyDir, "node_modules", "fastify"));
        }
      }
      throw new Error("Cannot load fastify from local node_modules, .ignored, or root .pnpm store.");
    }
  }
}

export interface BuildAppOptions {
  canvasRepository?: CanvasRepository;
  aiProvider?: AiProvider;
  aiService?: AiService;
}

export function buildApp(options: BuildAppOptions = {}) {
  const app = loadFastify()();
  app.register(healthRoutes);
  const canvasRepository =
    options.canvasRepository ??
    new FileCanvasRepository(join(dirname(fileURLToPath(import.meta.url)), "data", "canvases"));
  const canvasService = new CanvasService(canvasRepository);
  app.register(canvasRoutes, { service: canvasService });
  const aiService = options.aiService ?? new AiService({ provider: options.aiProvider, apiKey: process.env.OPENAI_API_KEY });
  app.register(aiRoutes, { service: aiService });
  return app;
}
