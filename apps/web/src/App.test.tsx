import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import App from "./App";

test("renders the studio shell regions", () => {
  const markup = renderToStaticMarkup(<App />);

  assert.match(markup, /data-testid="studio-topbar"/);
  assert.match(markup, /data-testid="studio-object-rail"/);
  assert.match(markup, /data-testid="studio-canvas-region"/);
  assert.match(markup, /data-testid="studio-inspector-region"/);
});
