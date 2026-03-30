import type { CanvasDocument } from "../store/canvas-store";

const apiBase = "/api";

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBase}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    }
  });

  if (!response.ok) {
    throw new Error(`Request failed with ${response.status}`);
  }

  return (await response.json()) as T;
}

export function saveCanvasDocument(document: CanvasDocument) {
  return requestJson<CanvasDocument>(`/canvas/${encodeURIComponent(document.id)}`, {
    method: "PUT",
    body: JSON.stringify(document)
  });
}

export function loadCanvasDocument(canvasId: string) {
  return requestJson<CanvasDocument>(`/canvas/${encodeURIComponent(canvasId)}`);
}

export function validateCanvasDocument(canvasId: string) {
  return requestJson<{ issues: Array<{ code: string; severity: string; message: string }> }>(
    `/canvas/${encodeURIComponent(canvasId)}/validate`,
    {
      method: "POST"
    }
  );
}
