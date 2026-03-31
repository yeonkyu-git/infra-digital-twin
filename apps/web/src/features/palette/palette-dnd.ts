import type { PaletteItem } from "./palette-catalog";

export const PALETTE_DRAG_MIME = "application/x-infra-palette-item";

export function createPaletteDragPayload(item: PaletteItem): string {
  return JSON.stringify(item);
}

export function parsePaletteDragPayload(mimeType: string, payload: string): PaletteItem | null {
  if (mimeType !== PALETTE_DRAG_MIME) {
    return null;
  }

  try {
    return JSON.parse(payload) as PaletteItem;
  } catch {
    return null;
  }
}
