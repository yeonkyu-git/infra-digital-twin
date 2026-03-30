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
    os: "OS",
    vm: "VM",
    id: "ID"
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
    <>
      <div className="topology-canvas__inspector-card">
        <h3 className="topology-canvas__inspector-title">Selected entity</h3>
        {selectedEntity ? (
          <div>
            <p>{selectedEntity.name}</p>
            <p>{selectedEntity.type}</p>
          </div>
        ) : (
          <p>No entity selected</p>
        )}
      </div>

      <div className="topology-canvas__inspector-card">
        <h3 className="topology-canvas__inspector-title">Attributes</h3>
        {selectedEntity ? (
          <ul className="topology-canvas__inspector-list">
            {Object.entries(selectedEntity.attributes).map(([key, value]) => (
              <li key={key}>
                {formatAttributeLabel(key)}: {formatAttributeValue(value)}
              </li>
            ))}
          </ul>
        ) : (
          <p>Select a node to inspect type-specific attributes.</p>
        )}
      </div>

      <div className="topology-canvas__inspector-card">
        <h3 className="topology-canvas__inspector-title">Connected relationships</h3>
        {connectedRelationships.length > 0 ? (
          <ul className="topology-canvas__inspector-list">
            {connectedRelationships.map((relationship, index) => (
              <li key={relationship.id ?? `${relationship.type}-${index}`}>
                {relationship.type}: {relationship.from} -&gt; {relationship.to}
              </li>
            ))}
          </ul>
        ) : (
          <p>No connected relationships</p>
        )}
      </div>

      <div className="topology-canvas__inspector-card">
        <h3 className="topology-canvas__inspector-title">Active layers</h3>
        <div className="topology-canvas__toolbar">
          {activeLayers.map((layer) => (
            <span key={layer} className="topology-canvas__button is-active">
              {layer}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
