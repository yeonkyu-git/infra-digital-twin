import React from "react";
import type { AiReviewResponse } from "../../lib/api";

export interface ValidationIssue {
  code: string;
  severity: "info" | "warning" | "critical";
  message: string;
  entityIds: string[];
}

export interface RiskPanelProps {
  validationIssues: ValidationIssue[];
  reviewResult: AiReviewResponse | null;
  loading?: boolean;
  error?: string | null;
  onRequestReview: () => void;
}

function SeverityColumn({
  title,
  items
}: {
  title: string;
  items: Array<{ title: string; message: string; entityIds: string[] }>;
}) {
  return (
    <section className="risk-column">
      <h4>{title}</h4>
      {items.length > 0 ? (
        <div className="feature-panel__list">
          {items.map((item) => (
            <article key={`${title}-${item.title}`} className="feature-panel__item">
              <h3>{item.title}</h3>
              <p>{item.message}</p>
              {item.entityIds.length > 0 ? <span className="feature-panel__meta">{item.entityIds.join(", ")}</span> : null}
            </article>
          ))}
        </div>
      ) : (
        <p className="feature-panel__empty">No items in this severity bucket.</p>
      )}
    </section>
  );
}

function severityLabel(severity: ValidationIssue["severity"]) {
  switch (severity) {
    case "critical":
      return "치명적";
    case "warning":
      return "주의";
    default:
      return "정보";
  }
}

export function RiskPanel({
  validationIssues,
  reviewResult,
  loading = false,
  error = null,
  onRequestReview
}: RiskPanelProps) {
  const validationWarnings = validationIssues.filter((issue) => issue.severity === "warning");
  const validationCritical = validationIssues.filter((issue) => issue.severity === "critical");
  const validationInfo = validationIssues.filter((issue) => issue.severity === "info");
  const reviewWarnings = reviewResult?.risks.filter((risk) => risk.severity === "warning") ?? [];
  const reviewCritical = reviewResult?.risks.filter((risk) => risk.severity === "critical") ?? [];

  return (
    <section className="feature-panel feature-panel--risk feature-panel--secondary">
      <div className="feature-panel__header">
        <div>
          <p className="feature-panel__eyebrow">리스크</p>
          <h2>리스크 검토</h2>
        </div>
        <button type="button" className="feature-panel__button" onClick={onRequestReview} disabled={loading}>
          {loading ? "검토 중..." : "AI 검토"}
        </button>
      </div>

      <p className="feature-panel__lead">
        규칙 기반 검증과 AI 검토를 분리해 설계 이슈와 해석된 리스크를 함께 읽을 수 있습니다.
      </p>

      {error ? <p className="feature-panel__error">{error}</p> : null}

      <div className="risk-grid">
        <SeverityColumn
          title={`${severityLabel("critical")} (${validationCritical.length})`}
          items={validationCritical.map((issue) => ({
            title: issue.code,
            message: issue.message,
            entityIds: issue.entityIds
          }))}
        />
        <SeverityColumn
          title={`${severityLabel("warning")} (${validationWarnings.length})`}
          items={validationWarnings.map((issue) => ({
            title: issue.code,
            message: issue.message,
            entityIds: issue.entityIds
          }))}
        />
      </div>

      {validationInfo.length > 0 ? (
        <div className="feature-panel__summary">
          <h3>정보</h3>
          <div className="feature-panel__list">
            {validationInfo.map((issue) => (
              <article key={issue.code} className="feature-panel__item">
                <h3>{issue.code}</h3>
                <p>{issue.message}</p>
              </article>
            ))}
          </div>
        </div>
      ) : null}

      <div className="feature-panel__summary">
        <h3>AI 검토</h3>
        {reviewResult ? <p>{reviewResult.summary}</p> : <p className="feature-panel__empty">아직 생성된 AI 검토가 없습니다.</p>}
      </div>

      {reviewResult ? (
        <div className="risk-grid">
          <SeverityColumn
            title={`${severityLabel("critical")} (${reviewCritical.length})`}
            items={reviewCritical.map((risk) => ({
              title: risk.title,
              message: risk.rationale,
              entityIds: risk.entityIds
            }))}
          />
          <SeverityColumn
            title={`${severityLabel("warning")} (${reviewWarnings.length})`}
            items={reviewWarnings.map((risk) => ({
              title: risk.title,
              message: risk.rationale,
              entityIds: risk.entityIds
            }))}
          />
        </div>
      ) : null}

      {reviewResult && reviewResult.suggestions.length > 0 ? (
        <div className="feature-panel__summary">
          <h3>권고</h3>
          <div className="feature-panel__list">
            {reviewResult.suggestions.map((suggestion) => (
              <article key={suggestion.title} className="feature-panel__item">
                <h3>{suggestion.title}</h3>
                <p>{suggestion.rationale}</p>
              </article>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
