import { createRequire } from "node:module";
import { healthRoutes } from "./routes/health.ts";

const require = createRequire(import.meta.url);
const Fastify = require("../../../node_modules/.pnpm/fastify@5.8.4/node_modules/fastify");

export function buildApp() {
  const app = Fastify();
  app.register(healthRoutes);
  return app;
}
