export function healthRoutes(app) {
  app.get("/health", async () => ({ ok: true }));
}
