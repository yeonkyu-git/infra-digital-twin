export function AppShell() {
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

      <main className="shell__body">
        <aside className="panel panel--palette">
          <div className="panel__header">
            <h2>Palette</h2>
            <span>Objects</span>
          </div>
          <div className="palette-grid">
            <button className="palette-card">Zone</button>
            <button className="palette-card">Platform</button>
            <button className="palette-card">Server</button>
            <button className="palette-card">Switch</button>
          </div>
        </aside>

        <section className="canvas-panel">
          <div className="panel__header">
            <h2>Topology Canvas</h2>
            <span>Production View</span>
          </div>
          <div className="canvas-stage">
            <div className="canvas-zone">
              <span className="canvas-zone__label">Production</span>
              <div className="canvas-node canvas-node--platform">SimpliVity Cluster</div>
              <div className="canvas-node canvas-node--server">ESXi Host A</div>
              <div className="canvas-node canvas-node--server">ESXi Host B</div>
              <svg className="canvas-links" viewBox="0 0 600 320" aria-hidden="true">
                <path d="M220 95 C280 95, 320 150, 380 150" />
                <path d="M220 95 C280 95, 320 220, 380 220" />
              </svg>
            </div>
          </div>
        </section>

        <aside className="panel panel--inspector">
          <div className="panel__header">
            <h2>Inspector</h2>
            <span>Context</span>
          </div>
          <div className="inspector-card">
            <h3>Selected Node</h3>
            <p>SimpliVity Cluster</p>
          </div>
          <div className="inspector-card">
            <h3>Signals</h3>
            <ul>
              <li>Uplink redundancy review pending</li>
              <li>Backup policy not attached</li>
            </ul>
          </div>
        </aside>
      </main>
    </div>
  );
}
