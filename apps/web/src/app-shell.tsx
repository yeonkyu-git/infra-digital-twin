import { useState } from "react";
import { requestAiCopilot, requestAiReview, validateCanvasDocument, type AiCopilotResponse, type AiReviewResponse } from "./lib/api";
import { ProjectProfilePanel } from "./features/project-profile";
import { AiCopilotPanel } from "./features/ai";
import { RiskPanel, type ValidationIssue } from "./features/risks";
import { TopologyCanvas } from "./features/canvas/topology-canvas";
import { useCanvasStore } from "./store/canvas-store";

function buildTopologySummary() {
  const snapshot = useCanvasStore.getState().snapshot();

  const nodeSummary = snapshot.nodes.length > 0
    ? snapshot.nodes.map((node) => `${node.type}:${node.name}`).join(", ")
    : "empty canvas";

  return [
    `canvas=${snapshot.id}`,
    `nodes=${snapshot.nodes.length}`,
    `edges=${snapshot.edges.length}`,
    `layers=${snapshot.activeLayers.join("/")}`,
    `topology=${nodeSummary}`
  ].join(" | ");
}

export function AppShell() {
  const projectProfile = useCanvasStore((state) => state.projectProfile);
  const updateProjectProfile = useCanvasStore((state) => state.updateProjectProfile);
  const canvasId = useCanvasStore((state) => state.id);

  const [copilotResult, setCopilotResult] = useState<AiCopilotResponse | null>(null);
  const [copilotLoading, setCopilotLoading] = useState(false);
  const [copilotError, setCopilotError] = useState<string | null>(null);
  const [reviewResult, setReviewResult] = useState<AiReviewResponse | null>(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [validationIssues, setValidationIssues] = useState<ValidationIssue[]>([]);

  async function handleRequestSuggestions() {
    setCopilotLoading(true);
    setCopilotError(null);

    try {
      const response = await requestAiCopilot({
        projectProfile,
        topologySummary: buildTopologySummary()
      });
      setCopilotResult(response);
    } catch (error) {
      setCopilotError(error instanceof Error ? error.message : "Unable to load suggestions");
    } finally {
      setCopilotLoading(false);
    }
  }

  async function handleRequestReview() {
    setReviewLoading(true);
    setReviewError(null);

    try {
      const [validation, response] = await Promise.all([
        validateCanvasDocument(canvasId),
        requestAiReview({
          projectProfile,
          topologySummary: buildTopologySummary()
        })
      ]);

      setValidationIssues(validation.issues as ValidationIssue[]);
      setReviewResult(response);
    } catch (error) {
      setReviewError(error instanceof Error ? error.message : "Unable to load review");
    } finally {
      setReviewLoading(false);
    }
  }

  return (
    <div className="shell">
      <header className="shell__header">
        <div>
          <p className="shell__eyebrow">Ontology-Driven Infrastructure</p>
          <h1>Infra Digital Twin</h1>
        </div>
        <div className="shell__status">
          <span className="shell__status-dot" />
          <span>Design Workspace</span>
        </div>
      </header>

      <div className="shell__canvas">
        <TopologyCanvas />
      </div>

      <section className="shell__deck">
        <ProjectProfilePanel profile={projectProfile} onChange={updateProjectProfile} />
        <AiCopilotPanel
          projectProfile={projectProfile}
          topologySummary={buildTopologySummary()}
          result={copilotResult}
          loading={copilotLoading}
          error={copilotError}
          onRequestSuggestions={() => void handleRequestSuggestions()}
        />
        <RiskPanel
          validationIssues={validationIssues}
          reviewResult={reviewResult}
          loading={reviewLoading}
          error={reviewError}
          onRequestReview={() => void handleRequestReview()}
        />
      </section>
    </div>
  );
}
