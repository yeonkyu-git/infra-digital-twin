import Fastify from "fastify";
import { healthRoutes } from "./routes/health.ts";

export function buildApp() {
  const app = Fastify();
  app.register(healthRoutes);
  return app;
}
