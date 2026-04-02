import { getObjectMetaLine, getObjectRegistry, getObjectTitle } from "../config/object-registry.js";
import { getSelectionBounds } from "../lib/selection.js";
import { renderCanvasEdges } from "./canvas-edges.js";
import { renderEdgeInspectorSection, renderInspectorSections } from "./inspector-fields.js";
import { getVirtualizationBadges, isVirtualizationHost } from "./virtualization-host.js";

const SECTION_LABELS = {
  compute: "컴퓨팅",
  network: "네트워크",
  storage: "스토리지"
};

const TYPE_LABELS = {
  "bare-metal-server": "베어메탈 서버",
  "virtualization-host": "가상화 호스트",
  "container-host": "컨테이너 호스트",
  "l2-switch": "L2 스위치",
  "l3-switch": "L3 스위치",
  "l4-switch": "L4 스위치",
  firewall: "방화벽",
  "load-balancer": "로드밸런서",
  "san-array": "SAN 스토리지",
  "nas-array": "NAS 스토리지"
};

function getSectionLabel(registry) {
  return SECTION_LABELS[registry.category] || registry.section || "오브젝트";
}

function getTypeLabel(item, registry) {
  return TYPE_LABELS[item.type] || registry.label || item.type;
}

function renderCanvasNode(item, state) {
  const registry = getObjectRegistry(item.type);
  const isSelected = item.id === state.selectedId || state.selectedIds.includes(item.id);
  const badges = isVirtualizationHost(item) ? getVirtualizationBadges(item) : [];
  const title = getObjectTitle(item);

  const node = document.createElement("div");
  const isDragging = Array.isArray(state.dragNode?.ids) ? state.dragNode.ids.includes(item.id) : state.dragNode?.leadId === item.id;
  node.className = `object-node object-node--${item.type}${isSelected ? " is-selected" : ""}${isDragging ? " is-dragging" : ""}`;
  node.dataset.objectId = item.id;
  node.setAttribute("role", "button");
  node.setAttribute("tabindex", "0");
  node.style.left = `${item.position.x}px`;
  node.style.top = `${item.position.y}px`;
  node.innerHTML = `
    <span class="object-node__visual">
      <span class="object-node__glyph">${registry.visual}</span>
    </span>
    <span class="object-node__content">
      <span class="object-node__label">${title}</span>
      <span class="object-node__subtle">${getTypeLabel(item, registry)}</span>
      ${badges.length ? `<span class="object-node__badges">${badges.map((badge) => `<span class="object-node__badge">${badge}</span>`).join("")}</span>` : ""}
    </span>
    ${item.id === state.selectedId ? `<button type="button" class="object-node__connect" data-action="start-connection" data-object-id="${item.id}" aria-label="케이블 연결 시작">+</button>` : ""}
    ${isVirtualizationHost(item) ? `<button type="button" class="object-node__internals" data-action="open-internal-topology" data-object-id="${item.id}">열기</button>` : ""}
  `;

  return node;
}

export function renderCanvas(canvasElement, state) {
  canvasElement.innerHTML = "";
  renderCanvasEdges(canvasElement, state);

  if (state.objects.length === 0) {
    const empty = document.createElement("div");
    empty.className = "canvas-empty";
    empty.innerHTML = `
      <div class="canvas-empty__eyebrow">Canvas</div>
      <div class="canvas-empty__title">아직 배치된 오브젝트가 없습니다.</div>
      <div class="canvas-empty__meta">왼쪽 라이브러리에서 장비를 끌어와 캔버스를 구성하세요.</div>
    `;
    canvasElement.appendChild(empty);
  }

  for (const item of state.objects) {
    canvasElement.appendChild(renderCanvasNode(item, state));
  }

  if (state.selectionBox) {
    const bounds = getSelectionBounds(state.selectionBox.start, state.selectionBox.current);
    const box = document.createElement("div");
    box.className = "selection-box";
    box.style.left = `${bounds.left}px`;
    box.style.top = `${bounds.top}px`;
    box.style.width = `${Math.max(1, bounds.right - bounds.left)}px`;
    box.style.height = `${Math.max(1, bounds.bottom - bounds.top)}px`;
    canvasElement.appendChild(box);
  }
}

function renderEmptyInspector() {
  return `
    <section class="detail-card detail-card--empty">
      <div class="detail-section-label">선택</div>
      <h3 class="detail-card__title">선택된 오브젝트가 없습니다.</h3>
      <p class="detail-card__meta">캔버스에서 장비나 케이블을 클릭하면 상세 정보를 볼 수 있습니다.</p>
    </section>
  `;
}

export function renderInspector(detailPanelElement, drawerElement, backdropElement, state) {
  const item = state.objects.find((entry) => entry.id === state.selectedId);
  const edge = state.edges.find((entry) => entry.id === state.selectedEdgeId);

  if (edge) {
    detailPanelElement.innerHTML = renderEdgeInspectorSection(edge, state.objects);
  } else if (state.selectedIds.length > 1) {
    detailPanelElement.innerHTML = `
      <section class="detail-card detail-card--empty">
        <div class="detail-section-label">다중 선택</div>
        <h3 class="detail-card__title">${state.selectedIds.length}개 오브젝트 선택됨</h3>
        <p class="detail-card__meta">현재는 개별 상세 보기만 지원합니다. 필요하면 그룹 작업을 다음 단계에서 추가할 수 있습니다.</p>
      </section>
    `;
  } else if (!item) {
    detailPanelElement.innerHTML = renderEmptyInspector();
  } else {
    const registry = getObjectRegistry(item.type);
    const typeFields = renderInspectorSections(item, registry);

    detailPanelElement.innerHTML = `
      <section class="detail-card">
        <div class="detail-section-label">${getSectionLabel(registry)}</div>
        <div class="detail-card__header">
          <div>
            <h3 class="detail-card__title">${getObjectTitle(item)}</h3>
            <p class="detail-card__meta">${getTypeLabel(item, registry)} · ${getObjectMetaLine(item)}</p>
          </div>
        </div>
      </section>
      ${typeFields}
      <section class="detail-card detail-card--muted">
        <div class="detail-section-label">AI 도구</div>
        <div class="ai-actions">
          <button type="button">배치 제안</button>
          <button type="button">리스크 요약</button>
          <button type="button">작업 초안</button>
        </div>
      </section>
    `;
  }

  drawerElement.classList.toggle("is-open", state.inspectorOpen);
  backdropElement.classList.toggle("is-open", state.inspectorOpen);
}
