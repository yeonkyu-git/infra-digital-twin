function getNodeAnchor(position) {
  return {
    x: position.x + 62,
    y: position.y + 38
  };
}

function buildCurve(start, end) {
  const delta = Math.max(80, Math.abs(end.x - start.x) * 0.45);
  return `M ${start.x} ${start.y} C ${start.x + delta} ${start.y}, ${end.x - delta} ${end.y}, ${end.x} ${end.y}`;
}

function getCurveMidpoint(start, end) {
  return {
    x: (start.x + end.x) / 2,
    y: (start.y + end.y) / 2
  };
}

export function renderCanvasEdges(canvasElement, state) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "canvas-edges");
  svg.setAttribute("viewBox", `0 0 ${canvasElement.clientWidth || 1600} ${canvasElement.clientHeight || 900}`);
  svg.setAttribute("preserveAspectRatio", "none");

  for (const edge of state.edges || []) {
    const source = state.objects.find((item) => item.id === edge.fromObjectId);
    const target = state.objects.find((item) => item.id === edge.toObjectId);
    if (!source || !target) {
      continue;
    }

    const start = getNodeAnchor(source.position);
    const end = getNodeAnchor(target.position);
    const pathData = buildCurve(start, end);

    const hit = document.createElementNS("http://www.w3.org/2000/svg", "path");
    hit.setAttribute("d", pathData);
    hit.setAttribute("class", "canvas-edge-hit");
    hit.dataset.edgeId = edge.id;
    svg.appendChild(hit);

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", pathData);
    path.setAttribute("class", `canvas-edge${edge.id === state.selectedEdgeId ? " is-selected" : ""}`);
    path.dataset.edgeId = edge.id;
    svg.appendChild(path);

    if (edge.id === state.selectedEdgeId) {
      const mid = getCurveMidpoint(start, end);
      const badge = document.createElement("button");
      badge.type = "button";
      badge.className = "canvas-edge-delete-badge";
      badge.dataset.edgeId = edge.id;
      badge.style.left = `${mid.x - 12}px`;
      badge.style.top = `${mid.y - 12}px`;
      badge.textContent = "-";
      canvasElement.appendChild(badge);
    }
  }

  if (state.connectionPreview) {
    const source = state.objects.find((item) => item.id === state.connectionPreview.fromObjectId);
    if (source) {
      const start = getNodeAnchor(source.position);
      const end = state.connectionPreview.pointer;
      const preview = document.createElementNS("http://www.w3.org/2000/svg", "path");
      preview.setAttribute("d", buildCurve(start, end));
      preview.setAttribute("class", "canvas-edge canvas-edge--preview");
      svg.appendChild(preview);
    }
  }

  canvasElement.appendChild(svg);
}
