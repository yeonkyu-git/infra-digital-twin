import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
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
    return require("../node_modules/.ignored/fastify");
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
