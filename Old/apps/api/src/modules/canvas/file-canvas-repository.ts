import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { CanvasDocument, CanvasRepository } from "./canvas-repository.ts";

function assertCanvasId(id: string) {
  if (!/^[A-Za-z0-9_-]+$/.test(id)) {
    throw new Error(`Invalid canvas id: ${id}`);
  }
}

export class FileCanvasRepository implements CanvasRepository {
  private readonly baseDir: string;

  constructor(baseDir: string) {
    this.baseDir = baseDir;
  }

  private getCanvasPath(id: string) {
    assertCanvasId(id);
    return join(this.baseDir, `${id}.json`);
  }

  async load(id: string): Promise<CanvasDocument | null> {
    const filePath = this.getCanvasPath(id);

    try {
      const raw = await readFile(filePath, "utf8");
      return JSON.parse(raw) as CanvasDocument;
    } catch (error) {
      if (error instanceof Error && "code" in error && (error as NodeJS.ErrnoException).code === "ENOENT") {
        return null;
      }

      throw error;
    }
  }

  async save(canvas: CanvasDocument): Promise<CanvasDocument> {
    const filePath = this.getCanvasPath(canvas.id);
    await mkdir(this.baseDir, { recursive: true });
    await writeFile(filePath, JSON.stringify(canvas, null, 2), "utf8");
    return canvas;
  }
}
