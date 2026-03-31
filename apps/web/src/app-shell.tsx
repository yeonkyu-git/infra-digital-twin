export function AppShell() {
  return (
    <div className="shell">
      <header className="shell__header" data-testid="studio-topbar">
        <h1>Studio Topbar</h1>
      </header>

      <aside className="shell__rail shell__rail--objects" data-testid="studio-object-rail">
        <h2>Object Rail</h2>
      </aside>

      <section className="shell__canvas" data-testid="studio-canvas-region">
        <h2>Canvas Region</h2>
      </section>

      <aside className="shell__rail shell__rail--inspector" data-testid="studio-inspector-region">
        <h2>Inspector Region</h2>
      </aside>
    </div>
  );
}
