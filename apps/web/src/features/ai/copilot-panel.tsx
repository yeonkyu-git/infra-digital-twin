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
    <section className="feature-panel feature-panel--ai">
      <div className="feature-panel__header">
        <div>
          <p className="feature-panel__eyebrow">AI</p>
          <h2>AI Copilot</h2>
        </div>
        <button type="button" className="feature-panel__button" onClick={onRequestSuggestions} disabled={loading}>
          {loading ? "Working..." : "Generate suggestions"}
        </button>
      </div>

      <p className="feature-panel__lead">
        The copilot reads the project profile and the current topology summary before suggesting next moves.
      </p>

      <div className="ai-profile">
        <ProfileTag label="Availability" value={projectProfile.availability} />
        <ProfileTag label="DR" value={projectProfile.drRequirement} />
        <ProfileTag label="Backup" value={projectProfile.backupExpectation} />
      </div>

      <div className="feature-panel__summary">
        <h3>Topology summary</h3>
        <p>{topologySummary}</p>
      </div>

      {error ? <p className="feature-panel__error">{error}</p> : null}

      <div className="feature-panel__stack">
        {result ? (
          <>
            <div className="feature-panel__summary">
              <h3>Copilot summary</h3>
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
          <p className="feature-panel__empty">No suggestions generated yet.</p>
        )}
      </div>
    </section>
  );
}

export const CopilotPanel = AiCopilotPanel;
