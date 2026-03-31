import type { DigitalTwinEntity, RelationshipType } from "@infra/domain";
import type { CanvasLayer } from "../../store/canvas-store";

export interface InspectorRelationship {
  id?: string;
  from: string;
  to: string;
  type: RelationshipType;
}

export interface InspectorPanelProps {
  selectedEntity: DigitalTwinEntity | null;
  relationships?: InspectorRelationship[];
  activeLayers: CanvasLayer[];
}

function formatAttributeLabel(key: string) {
  const abbreviations: Record<string, string> = {
    os: "운영 체제",
    vm: "가상 머신",
    id: "식별자"
  };

  if (key in abbreviations) {
    return abbreviations[key];
  }

  return key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/^\w/, (value) => value.toUpperCase());
}

function formatAttributeValue(value: unknown) {
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }

  if (value === null || value === undefined) {
    return "n/a";
  }

  return JSON.stringify(value);
}

export function InspectorPanel({
  selectedEntity,
  relationships = [],
  activeLayers
}: InspectorPanelProps) {
  const connectedRelationships = selectedEntity
    ? relationships.filter((relationship) => relationship.from === selectedEntity.id || relationship.to === selectedEntity.id)
    : [];

  return (
    <section className="feature-panel feature-panel--inspector">
      <div className="feature-panel__header">
        <div>
          <p className="feature-panel__eyebrow">컨텍스트</p>
          <h2>상세 정보</h2>
        </div>
      </div>

      {!selectedEntity ? (
        <div className="inspector-empty">
          <p className="inspector-empty__title">선택한 오브젝트가 없습니다.</p>
          <p className="inspector-empty__hint">캔버스에서 노드를 선택하면 기본 정보, 속성, 연결 관계가 여기에 표시됩니다.</p>
        </div>
      ) : (
        <div className="inspector-stack">
          <section className="inspector-section">
            <h3 className="inspector-section__title">기본 정보</h3>
            <div className="inspector-summary">
              <div className="inspector-summary__grid">
                <div className="inspector-summary__item">
                  <span className="inspector-summary__label">이름</span>
                  <span className="inspector-summary__value">{selectedEntity.name}</span>
                </div>
                <div className="inspector-summary__item">
                  <span className="inspector-summary__label">유형</span>
                  <span className="inspector-summary__value">{selectedEntity.type}</span>
                </div>
              </div>
            </div>
          </section>

          <section className="inspector-section">
            <h3 className="inspector-section__title">속성</h3>
            <ul className="inspector-list">
              {Object.entries(selectedEntity.attributes).map(([key, value]) => (
                <li key={key} className="inspector-list__item">
                  <span className="inspector-list__label">{formatAttributeLabel(key)}</span>
                  <span className="inspector-list__value">{formatAttributeValue(value)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="inspector-section">
            <h3 className="inspector-section__title">연결 관계</h3>
            {connectedRelationships.length > 0 ? (
              <ul className="inspector-list">
                {connectedRelationships.map((relationship, index) => (
                  <li key={relationship.id ?? `${relationship.type}-${index}`} className="inspector-list__item">
                    <span className="inspector-list__label">{relationship.type}</span>
                    <span className="inspector-list__value">
                      {relationship.from} → {relationship.to}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="feature-panel__empty">연결된 관계가 없습니다.</p>
            )}
          </section>

          <section className="inspector-section">
            <h3 className="inspector-section__title">리스크 검토</h3>
            <div className="inspector-note">
              <p className="inspector-note__title">
                {activeLayers.includes("backup") ? "백업 레이어가 활성화되어 있습니다." : "백업 레이어가 비활성화되어 있습니다."}
              </p>
              <p className="inspector-note__body">
                선택된 오브젝트의 연결 수 {connectedRelationships.length}개를 기준으로 검토 우선순위를 잡습니다.
              </p>
            </div>
          </section>

          <section className="inspector-section">
            <h3 className="inspector-section__title">AI 권고</h3>
            <div className="inspector-note">
              <p className="inspector-note__title">선택한 오브젝트에 맞춘 다음 검토 항목을 제안합니다.</p>
              <ul className="inspector-pills" aria-label="활성 레이어">
                {activeLayers.map((layer) => (
                  <li key={layer} className="inspector-pill">
                    {layer}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
