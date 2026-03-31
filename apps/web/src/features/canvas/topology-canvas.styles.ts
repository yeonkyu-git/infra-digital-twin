export const topologyCanvasStyles = String.raw`
.topology-canvas {
  display: grid;
  grid-template-columns: minmax(220px, 280px) minmax(0, 1fr) 300px;
  gap: 16px;
  min-height: 100%;
}

.topology-canvas__panel {
  border: 1px solid var(--border);
  border-radius: 20px;
  background: var(--bg-panel);
  backdrop-filter: blur(18px);
  box-shadow: var(--shadow);
  overflow: hidden;
}

.topology-canvas__panel--palette,
.topology-canvas__panel--inspector {
  padding: 18px;
}

.topology-canvas__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.topology-canvas__eyebrow {
  margin: 0;
  color: var(--accent);
  font-size: 0.72rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.topology-canvas__title {
  margin: 4px 0 0;
  font-size: 1.1rem;
}

.topology-canvas__toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.topology-canvas__button {
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 10px 14px;
  background: rgba(255, 255, 255, 0.04);
  color: var(--text);
  transition: transform 120ms ease, border-color 120ms ease, background 120ms ease;
}

.topology-canvas__button:hover {
  transform: translateY(-1px);
  border-color: rgba(105, 195, 255, 0.4);
  background: rgba(105, 195, 255, 0.08);
}

.topology-canvas__button.is-active {
  border-color: rgba(105, 195, 255, 0.52);
  background: rgba(105, 195, 255, 0.14);
}

.topology-canvas__palette {
  display: grid;
  gap: 10px;
}

.topology-canvas__palette-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.topology-canvas__palette-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: linear-gradient(180deg, rgba(20, 34, 50, 0.92), rgba(12, 20, 31, 0.92));
  color: var(--text);
}

.topology-canvas__stage-panel {
  padding: 18px;
  background:
    radial-gradient(circle at top, rgba(70, 129, 180, 0.18), transparent 48%),
    linear-gradient(180deg, rgba(11, 18, 28, 0.95), rgba(7, 13, 20, 0.98));
}

.topology-canvas__stage {
  position: relative;
  min-height: 680px;
  border-radius: 18px;
  border: 1px solid rgba(105, 195, 255, 0.14);
  background:
    linear-gradient(rgba(105, 195, 255, 0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(105, 195, 255, 0.06) 1px, transparent 1px),
    radial-gradient(circle at top left, rgba(54, 104, 152, 0.28), transparent 34%),
    #08111a;
  background-size: 32px 32px, 32px 32px, auto, auto;
  overflow: hidden;
}

.topology-canvas__edges {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.topology-canvas__edge {
  fill: none;
  stroke: rgba(105, 195, 255, 0.48);
  stroke-width: 2;
  stroke-linecap: round;
}

.topology-canvas__edge-label {
  fill: rgba(215, 232, 244, 0.7);
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.topology-node {
  position: absolute;
  min-width: 184px;
  padding: 14px 16px 15px;
  border: 1px solid rgba(105, 195, 255, 0.22);
  border-radius: 18px;
  background: rgba(16, 27, 41, 0.96);
  box-shadow: 0 18px 34px rgba(0, 0, 0, 0.3);
  text-align: left;
  color: var(--text);
  transition: transform 120ms ease, border-color 120ms ease, box-shadow 120ms ease;
}

.topology-node:hover {
  transform: translateY(-1px);
  border-color: rgba(105, 195, 255, 0.44);
  box-shadow: 0 22px 40px rgba(0, 0, 0, 0.36);
}

.topology-node.is-selected {
  border-color: rgba(143, 227, 136, 0.64);
  box-shadow: 0 0 0 1px rgba(143, 227, 136, 0.18), 0 24px 42px rgba(0, 0, 0, 0.38);
}

.topology-node__badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
  color: var(--accent);
  font-size: 0.7rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.topology-node__name {
  display: block;
  font-size: 1rem;
  letter-spacing: -0.02em;
}

.topology-node__subtitle {
  display: block;
  margin-top: 5px;
  color: var(--muted);
  font-size: 0.85rem;
}

.topology-node--zone {
  border-color: rgba(105, 195, 255, 0.34);
  background: linear-gradient(180deg, rgba(14, 34, 53, 0.92), rgba(10, 20, 31, 0.96));
}

.topology-node--platform {
  border-color: rgba(105, 195, 255, 0.28);
}

.topology-node--server {
  border-color: rgba(255, 198, 105, 0.24);
}

.topology-node--network {
  border-color: rgba(150, 164, 255, 0.24);
}

.topology-node--cluster {
  border-color: rgba(143, 227, 136, 0.24);
}

.topology-node--datastore {
  border-color: rgba(105, 195, 255, 0.24);
}

.topology-node--vm {
  border-color: rgba(239, 158, 255, 0.24);
}

.topology-canvas__inspector-card + .topology-canvas__inspector-card {
  margin-top: 12px;
}

.topology-canvas__inspector-card {
  padding: 16px;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.03);
}

.topology-canvas__inspector-title {
  margin: 0 0 8px;
  font-size: 0.92rem;
}

.topology-canvas__inspector-list {
  margin: 0;
  padding-left: 18px;
  color: var(--muted);
}

.topology-canvas__empty {
  display: grid;
  place-items: center;
  min-height: 100%;
  color: var(--muted);
}

@media (max-width: 1180px) {
  .topology-canvas {
    grid-template-columns: 1fr;
  }

  .topology-canvas__stage {
    min-height: 540px;
  }
}
`;
