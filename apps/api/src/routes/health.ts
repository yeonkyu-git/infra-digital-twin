export function healthRoutes(app: { get(path: string, handler: () => Promise<{ ok: true }>): void }) {
  app.get("/health", async () => ({ ok: true }));
}
