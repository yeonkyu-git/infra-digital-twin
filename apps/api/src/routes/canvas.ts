import type { FastifyPluginAsync } from "fastify";
import type { CanvasService } from "../modules/canvas/canvas-service.ts";
import type { CanvasInput } from "../modules/canvas/canvas-repository.ts";

export interface CanvasRoutesOptions {
  service: CanvasService;
}

export const canvasRoutes: FastifyPluginAsync<CanvasRoutesOptions> = async (app, options) => {
  const { service } = options;

  app.get("/api/canvas/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const canvas = await service.getCanvas(id);

    if (!canvas) {
      return reply.code(404).send({
        error: "Canvas not found"
      });
    }

    return canvas;
  });

  app.put("/api/canvas/:id", async (request) => {
    const { id } = request.params as { id: string };
    return service.saveCanvas(id, request.body as CanvasInput);
  });

  app.post("/api/canvas/:id/validate", async (request, reply) => {
    const { id } = request.params as { id: string };
    const result = await service.validateCanvas(id);

    if (!result) {
      return reply.code(404).send({
        error: "Canvas not found"
      });
    }

    return result;
  });
};
