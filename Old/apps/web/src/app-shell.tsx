import { useEffect, useMemo, useState } from "react";
import { requestAiCopilot, requestAiReview, validateCanvasDocument, type AiCopilotResponse, type AiReviewResponse } from "./lib/api";
import { InspectorPanel } from "./features/inspector";
import { ProjectProfilePanel } from "./features/project-profile";
import { AiCopilotPanel } from "./features/ai";
import { RiskPanel, type ValidationIssue } from "./features/risks";
import { TopologyCanvas } from "./features/canvas/topology-canvas";
import { LayerToolbar } from "./features/layers";
import { PalettePanel } from "./features/palette";
import { StudioTopbar } from "./features/studio";
import { useCanvasStore } from "./store/canvas-store";

export function AppShell() {
  const canvasId = useCanvasStore((state) => state.id);
  const nodes = useCanvasStore((state) => state.nodes);
  const edges = useCanvasStore((state) => state.edges);
  const projectProfile = useCanvasStore((state) => state.projectProfile);
  const activeLayers = useCanvasStore((state) => state.activeLayers);
  const toggleLayer = useCanvasStore((state) => state.toggleLayer);
  const updateProjectProfile = useCanvasStore((state) => state.updateProjectProfile);
  const selectedEntityId = useCanvasStore((state) => state.selectedEntityId);

  const selectedEntity = nodes.find((node) => node.id === selectedEntityId) ?? null;
  const relationships = edges.map((edge) => ({
    id: edge.id,
    from: edge.from,
    to: edge.to,
    type: edge.type
  }));
  const selectedServerContext =
    selectedEntity?.type === "PhysicalServer"
      ? {
          type: selectedEntity.type,
          role: typeof selectedEntity.attributes.role === "string" ? selectedEntity.attributes.role : undefined,
          attributes: selectedEntity.attributes
        }
      : null;

  const topologySummary = useMemo(() => {
    const selectionSummary = selectedEntity ? `${selectedEntity.name} · ${selectedEntity.type}` : "선택된 오브젝트 없음";

    return `선택 ${selectionSummary}, 노드 ${nodes.length}개, 관계 ${edges.length}개, 활성 레이어 ${activeLayers.length}개`;
  }, [activeLayers.length, edges.length, nodes.length, selectedEntity]);

  const [validationIssues, setValidationIssues] = useState<ValidationIssue[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [copilotResult, setCopilotResult] = useState<AiCopilotResponse | null>(null);
  const [copilotLoading, setCopilotLoading] = useState(false);
  const [copilotError, setCopilotError] = useState<string | null>(null);
  const [reviewResult, setReviewResult] = useState<AiReviewResponse | null>(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function runValidation() {
      try {
        const response = await validateCanvasDocument(canvasId);

        if (cancelled) {
          return;
        }

        setValidationIssues(
          response.issues.map((issue) => ({
            ...issue,
            entityIds: []
          }))
        );
        setValidationError(null);
      } catch {
        if (!cancelled) {
          setValidationError("검증 결과를 불러오지 못했습니다.");
        }
      }
    }

    void runValidation();

    return () => {
      cancelled = true;
    };
  }, [canvasId, edges, nodes, projectProfile]);

  async function handleRequestCopilotSuggestions() {
    setCopilotLoading(true);
    setCopilotError(null);

    try {
      const response = await requestAiCopilot({
        projectProfile,
        topologySummary
      });

      setCopilotResult(response);
    } catch {
      setCopilotError("AI 권고를 불러오지 못했습니다.");
    } finally {
      setCopilotLoading(false);
    }
  }

  async function handleRequestRiskReview() {
    setReviewLoading(true);
    setReviewError(null);

    try {
      const response = await requestAiReview({
        projectProfile,
        topologySummary
      });

      setReviewResult(response);
    } catch {
      setReviewError("AI 검토를 불러오지 못했습니다.");
    } finally {
      setReviewLoading(false);
    }
  }

  return (
    <div className="shell">
      <StudioTopbar
        layerToolbar={<LayerToolbar activeLayers={activeLayers} onToggleLayer={toggleLayer} />}
      />

      <aside className="shell__rail shell__rail--objects" data-testid="studio-object-rail">
        <PalettePanel selectedServer={selectedServerContext} />
      </aside>

      <section className="shell__canvas" data-testid="studio-canvas-region">
        <TopologyCanvas />
      </section>

      <aside className="shell__rail shell__rail--inspector" data-testid="studio-inspector-region">
        <div className="inspector-stack">
          <InspectorPanel selectedEntity={selectedEntity} relationships={relationships} activeLayers={activeLayers} />
          <ProjectProfilePanel profile={projectProfile} onChange={updateProjectProfile} />
          <AiCopilotPanel
            projectProfile={projectProfile}
            topologySummary={topologySummary}
            result={copilotResult}
            loading={copilotLoading}
            error={copilotError ?? undefined}
            onRequestSuggestions={() => void handleRequestCopilotSuggestions()}
          />
          <RiskPanel
            validationIssues={validationError ? [] : validationIssues}
            reviewResult={reviewResult}
            loading={reviewLoading}
            error={reviewError ?? validationError ?? undefined}
            onRequestReview={() => void handleRequestRiskReview()}
          />
        </div>
      </aside>
    </div>
  );
}
