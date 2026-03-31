import React from "react";
import type { ProjectProfile } from "@infra/domain";
import type { AiCopilotResponse } from "../../lib/api";

export interface AiCopilotPanelProps {
  projectProfile: ProjectProfile;
  topologySummary: string;
  result: AiCopilotResponse | null;
  loading?: boolean;
  error?: string | null;
  onRequestSuggestions: () => void;
}

function ProfileTag({ label, value }: { label: string; value: string }) {
  return (
    <span className="ai-tag">
      <strong>{label}</strong>
      <span>{value}</span>
    </span>
  );
}

export function AiCopilotPanel({
  projectProfile,
  topologySummary,
  result,
  loading = false,
  error = null,
  onRequestSuggestions
}: AiCopilotPanelProps) {
  return (
    <section className="feature-panel feature-panel--ai feature-panel--secondary">
      <div className="feature-panel__header">
        <div>
          <p className="feature-panel__eyebrow">AI</p>
          <h2>AI 권고</h2>
        </div>
        <button type="button" className="feature-panel__button" onClick={onRequestSuggestions} disabled={loading}>
          {loading ? "생성 중..." : "권고 생성"}
        </button>
      </div>

      <p className="feature-panel__lead">
        프로젝트 프로필과 현재 토폴로지 요약을 함께 읽고 다음 조치안을 제안합니다.
      </p>

      <div className="ai-profile">
        <ProfileTag label="가용성" value={projectProfile.availability} />
        <ProfileTag label="DR" value={projectProfile.drRequirement} />
        <ProfileTag label="백업" value={projectProfile.backupExpectation} />
      </div>

      <div className="feature-panel__summary">
        <h3>토폴로지 요약</h3>
        <p>{topologySummary}</p>
      </div>

      {error ? <p className="feature-panel__error">{error}</p> : null}

      <div className="feature-panel__stack">
        {result ? (
          <>
            <div className="feature-panel__summary">
              <h3>권고 요약</h3>
              <p>{result.summary}</p>
            </div>
            <div className="feature-panel__list">
              {result.suggestions.map((suggestion) => (
                <article key={suggestion.title} className="feature-panel__item">
                  <h3>{suggestion.title}</h3>
                  <p>{suggestion.rationale}</p>
                </article>
              ))}
            </div>
          </>
        ) : (
          <p className="feature-panel__empty">아직 생성된 권고가 없습니다.</p>
        )}
      </div>
    </section>
  );
}

export const CopilotPanel = AiCopilotPanel;
