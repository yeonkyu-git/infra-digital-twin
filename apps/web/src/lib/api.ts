import type { AIReviewRequest, ProjectProfile } from "@infra/domain";
import type { CanvasDocument } from "../store/canvas-store";

const apiBase = "/api";

async function requestJson<T>(path: string, init?: RequestInit, fetchImpl: typeof fetch = fetch): Promise<T> {
  const response = await fetchImpl(`${apiBase}${path}`, {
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

export interface AiSuggestion {
  title: string;
  rationale: string;
  entityIds: string[];
}

export interface AiRisk {
  title: string;
  severity: "warning" | "critical";
  rationale: string;
  entityIds: string[];
}

export interface AiCopilotResponse {
  summary: string;
  suggestions: AiSuggestion[];
}

export interface AiReviewResponse {
  summary: string;
  suggestions: AiSuggestion[];
  risks: AiRisk[];
}

export function requestAiCopilot(payload: AIReviewRequest, fetchImpl: typeof fetch = fetch) {
  return requestJson<AiCopilotResponse>(
    "/ai/copilot",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    fetchImpl
  );
}

export function requestAiReview(payload: AIReviewRequest, fetchImpl: typeof fetch = fetch) {
  return requestJson<AiReviewResponse>(
    "/ai/review",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    fetchImpl
  );
}
