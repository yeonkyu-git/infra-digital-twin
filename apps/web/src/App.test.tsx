import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import App from "./App";

test("renders the topology workspace shell", () => {
  const markup = renderToStaticMarkup(<App />);

  assert.match(markup, /Infra Digital Twin/);
  assert.match(markup, /Topology Canvas/);
  assert.match(markup, /Design Workspace/);
  assert.match(markup, /Project Profile/);
  assert.match(markup, /AI Copilot/);
  assert.match(markup, /Risk Review/);
});
