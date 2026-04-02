import {
  OBJECT_CATALOG,
  TYPE_REGISTRY,
  createDefaultObject,
  normalizeObject
} from "./config/object-registry.js";
import { applyDragDelta, createDragSnapshot } from "./lib/canvas-drag.js";
import { getCanvasPoint, getClosestElement } from "./lib/helpers.js";
import { getSelectedObjectIds, getSelectionBounds } from "./lib/selection.js";
import { loadCanvas, saveCanvas } from "./services/canvas-api.js";
import { renderCanvas, renderInspector } from "./ui/render.js";
import {
  createInternalTopologyItem,
  deleteInternalTopologyItem,
  renderInternalTopology,
  updateInternalTopologyAssignment
} from "./ui/internal-topology.js";
import { renderLibrary } from "./ui/library.js";

const canvasElement = document.getElementById("canvas");
const detailPanelElement = document.getElementById("detail-panel");
const statusElement = document.getElementById("status-text");
const canvasModeElement = document.getElementById("canvas-mode");
const loadButton = document.getElementById("load-button");
const saveButton = document.getElementById("save-button");
const paletteElement = document.getElementById("palette");
const drawerElement = document.getElementById("inspector-drawer");
const drawerBackdropElement = document.getElementById("drawer-backdrop");
const drawerCloseButton = document.getElementById("drawer-close");
const topologyBackdropElement = document.getElementById("topology-backdrop");
const topologyElement = document.getElementById("internal-topology");

const state = {
  objects: [],
  edges: [],
  selectedId: null,
  selectedIds: [],
  selectedEdgeId: null,
  dragNode: null,
  dragMoved: false,
  inspectorOpen: false,
  internalTopologyOpen: false,
  internalTopologyObjectId: null,
  internalTopologyExpandedGroup: null,
  internalTopologySelectedItemId: null,
  internalTopologyExpertMode: false,
  connectionDraft: null,
  connectionPreview: null,
  selectionBox: null
};

function normalizeEdge(edge) {
  return {
    ...edge,
    meta: {
      cableType: edge?.meta?.cableType || "LC",
      linkSpeed: edge?.meta?.linkSpeed || "10G"
    }
  };
}

function setStatus(message) {
  if (statusElement) {
    statusElement.textContent = message;
  }
}

function setCanvasMode(message) {
  if (canvasModeElement) {
    canvasModeElement.textContent = message;
  }
}

function closeInternalTopology() {
  state.internalTopologyOpen = false;
  state.internalTopologyObjectId = null;
  state.internalTopologyExpandedGroup = null;
  state.internalTopologySelectedItemId = null;
  state.internalTopologyExpertMode = false;
}

function openInternalTopology(objectId, groupKey = null, itemId = null) {
  const item = state.objects.find((entry) => entry.id === objectId && entry.type === "virtualization-host");
  if (!item) {
    return;
  }

  state.internalTopologyOpen = true;
  state.internalTopologyObjectId = objectId;
  state.internalTopologyExpandedGroup = groupKey || "vms";
  state.internalTopologySelectedItemId = itemId;
  state.internalTopologyExpertMode = false;
  setStatus(`${item.name} 내부 토폴로지를 열었습니다.`);
}

function render() {
  renderLibrary(paletteElement, OBJECT_CATALOG);
  renderCanvas(canvasElement, state);
  renderInspector(detailPanelElement, drawerElement, drawerBackdropElement, state);
  renderInternalTopology(topologyElement, topologyBackdropElement, state);
  setCanvasMode(state.connectionDraft ? "케이블 연결 모드" : "오브젝트 배치 모드");
}

function selectObject(id) {
  state.selectedId = id;
  state.selectedIds = id ? [id] : [];
  state.selectedEdgeId = null;
  state.inspectorOpen = Boolean(id);
  render();
}

function selectObjects(ids) {
  state.selectedIds = ids;
  state.selectedId = ids.length === 1 ? ids[0] : null;
  state.selectedEdgeId = null;
  state.inspectorOpen = ids.length === 1;
  render();
}

function selectEdge(id) {
  state.selectedId = null;
  state.selectedIds = [];
  state.selectedEdgeId = id;
  state.inspectorOpen = Boolean(id);
  render();
}

function clearSelection() {
  state.selectedId = null;
  state.selectedIds = [];
  state.selectedEdgeId = null;
  state.inspectorOpen = false;
  render();
}

function beginConnection(fromObjectId, pointerX, pointerY) {
  state.connectionDraft = { fromObjectId };
  state.connectionPreview = { fromObjectId, pointer: getCanvasPoint(canvasElement, pointerX, pointerY) };
  state.selectedIds = fromObjectId ? [fromObjectId] : [];
  state.selectedId = fromObjectId;
  state.selectedEdgeId = null;
  state.inspectorOpen = false;
  setStatus("다른 오브젝트까지 드래그해서 케이블을 연결하세요.");
  render();
}

function finishConnection(targetObjectId) {
  if (!state.connectionDraft || state.connectionDraft.fromObjectId === targetObjectId) {
    state.connectionDraft = null;
    state.connectionPreview = null;
    render();
    return;
  }

  const duplicate = state.edges.some(
    (edge) =>
      (edge.fromObjectId === state.connectionDraft.fromObjectId && edge.toObjectId === targetObjectId) ||
      (edge.fromObjectId === targetObjectId && edge.toObjectId === state.connectionDraft.fromObjectId)
  );

  if (duplicate) {
    state.connectionDraft = null;
    state.connectionPreview = null;
    setStatus("이미 연결된 케이블입니다.");
    render();
    return;
  }

  const edge = {
    id: crypto.randomUUID(),
    type: "cable",
    fromObjectId: state.connectionDraft.fromObjectId,
    toObjectId: targetObjectId,
    status: "connected",
    meta: {
      cableType: "LC",
      linkSpeed: "10G"
    },
    createdAt: new Date().toISOString()
  };

  state.edges.push(edge);
  state.connectionDraft = null;
  state.connectionPreview = null;
  state.selectedIds = [];
  state.selectedId = null;
  state.selectedEdgeId = edge.id;
  state.inspectorOpen = true;
  setStatus("케이블을 생성했습니다.");
  render();
}

function cancelConnection(message = "케이블 생성을 취소했습니다.") {
  state.connectionDraft = null;
  state.connectionPreview = null;
  setStatus(message);
  render();
}

function addObject(type, position) {
  const item = createDefaultObject(type, position, state.objects);
  state.objects.push(item);
  selectObject(item.id);
  setStatus(`${TYPE_REGISTRY[type].label} 오브젝트를 캔버스에 추가했습니다.`);
}

function updateSelectedObject(mutator) {
  const index = state.objects.findIndex((item) => item.id === state.selectedId);
  if (index < 0) {
    return;
  }

  const next = structuredClone(state.objects[index]);
  mutator(next);
  state.objects[index] = next;
  render();
}

function updateSelectedEdge(mutator) {
  const index = state.edges.findIndex((edge) => edge.id === state.selectedEdgeId);
  if (index < 0) {
    return;
  }

  const next = structuredClone(state.edges[index]);
  mutator(next);
  state.edges[index] = next;
  render();
}

function updateInternalTopologyHost(mutator) {
  const index = state.objects.findIndex(
    (item) => item.id === state.internalTopologyObjectId && item.type === "virtualization-host"
  );
  if (index < 0) {
    return null;
  }

  const next = structuredClone(state.objects[index]);
  const result = mutator(next);
  state.objects[index] = next;
  return result ?? next;
}

function getTopologyFieldValue(fieldName) {
  if (!topologyElement || !fieldName) {
    return "";
  }

  const input = topologyElement.querySelector(`[data-topology-field="${fieldName}"]`);
  return input instanceof HTMLSelectElement || input instanceof HTMLInputElement ? input.value : "";
}

function assignInternalTopology(relation) {
  const sourceGroupKey = state.internalTopologyExpandedGroup || "vms";
  const sourceItemId = state.internalTopologySelectedItemId;
  if (!sourceItemId) {
    return;
  }

  const actionMap = {
    "assign-vm-portgroup": { relation: "portGroup", field: "vm-portgroup", status: "VM과 Port Group을 연결했습니다." },
    "assign-disk-datastore": { relation: "datastore", field: "disk-datastore", status: "Disk와 Datastore를 연결했습니다." },
    "assign-portgroup-vswitch": { relation: "vSwitch", field: "portgroup-vswitch", status: "Port Group과 vSwitch를 연결했습니다." },
    "assign-uplink-vswitch": { relation: "vSwitch", field: "uplink-vswitch", status: "Uplink와 vSwitch를 연결했습니다." }
  };

  const config = actionMap[relation];
  if (!config) {
    return;
  }

  const targetId = getTopologyFieldValue(config.field);
  updateInternalTopologyHost((host) => {
    updateInternalTopologyAssignment(host, {
      sourceGroupKey,
      sourceItemId,
      relation: config.relation,
      targetId
    });
  });
  setStatus(config.status);
  render();
}

function deleteSelectedEdge() {
  const index = state.edges.findIndex((edge) => edge.id === state.selectedEdgeId);
  if (index < 0) {
    return;
  }

  state.edges.splice(index, 1);
  state.selectedEdgeId = null;
  state.inspectorOpen = false;
  setStatus("케이블을 삭제했습니다.");
  render();
}

function deleteEdgeById(edgeId) {
  const index = state.edges.findIndex((edge) => edge.id === edgeId);
  if (index < 0) {
    return;
  }

  state.edges.splice(index, 1);
  if (state.selectedEdgeId === edgeId) {
    state.selectedEdgeId = null;
  }
  state.inspectorOpen = false;
  setStatus("케이블을 삭제했습니다.");
  render();
}

async function handleLoadCanvas() {
  const payload = await loadCanvas();
  const objects = Array.isArray(payload.objects)
    ? payload.objects
    : Array.isArray(payload.servers)
      ? payload.servers
      : [];

  state.objects = objects.map(normalizeObject).filter(Boolean);
  state.edges = Array.isArray(payload.edges) ? payload.edges.map(normalizeEdge) : [];
  state.selectedId = null;
  state.selectedIds = [];
  state.selectedEdgeId = null;
  state.inspectorOpen = false;
  state.connectionDraft = null;
  state.connectionPreview = null;
  state.selectionBox = null;
  closeInternalTopology();
  render();
  setStatus(`오브젝트 ${state.objects.length}개를 불러왔습니다.`);
}

async function handleSaveCanvas() {
  const payload = await saveCanvas({ objects: state.objects, edges: state.edges });
  state.objects = Array.isArray(payload.objects) ? payload.objects.map(normalizeObject).filter(Boolean) : [];
  state.edges = Array.isArray(payload.edges) ? payload.edges.map(normalizeEdge) : [];
  render();
  setStatus(`오브젝트 ${state.objects.length}개를 저장했습니다.`);
}

paletteElement?.addEventListener("dragstart", (event) => {
  const target = getClosestElement(event.target, "[data-object-type]");
  if (!target) {
    return;
  }

  event.dataTransfer?.setData("text/object-type", target.dataset.objectType || "");
  event.dataTransfer.effectAllowed = "copy";
});

canvasElement.addEventListener("dragover", (event) => {
  event.preventDefault();
  canvasElement.classList.add("is-drop-target");
});

canvasElement.addEventListener("dragleave", (event) => {
  if (event.target === canvasElement) {
    canvasElement.classList.remove("is-drop-target");
  }
});

canvasElement.addEventListener("drop", (event) => {
  event.preventDefault();
  canvasElement.classList.remove("is-drop-target");
  const objectType = event.dataTransfer?.getData("text/object-type");
  if (!objectType || !TYPE_REGISTRY[objectType]) {
    return;
  }

  addObject(objectType, getCanvasPoint(canvasElement, event.clientX, event.clientY));
});

canvasElement.addEventListener("dblclick", (event) => {
  const target = getClosestElement(event.target, ".object-node");
  if (!target?.dataset.objectId) {
    return;
  }

  const item = state.objects.find((entry) => entry.id === target.dataset.objectId);
  if (item?.type === "virtualization-host") {
    openInternalTopology(item.id);
    render();
  }
});

canvasElement.addEventListener("pointerdown", (event) => {
  const connectButton = getClosestElement(event.target, "[data-action='start-connection']");
  if (connectButton?.dataset.objectId) {
    beginConnection(connectButton.dataset.objectId, event.clientX, event.clientY);
    return;
  }

  const internalButton = getClosestElement(event.target, "[data-action='open-internal-topology']");
  if (internalButton?.dataset.objectId) {
    openInternalTopology(internalButton.dataset.objectId);
    render();
    return;
  }

  const edgeBadge = getClosestElement(event.target, ".canvas-edge-delete-badge");
  if (edgeBadge?.dataset.edgeId) {
    deleteEdgeById(edgeBadge.dataset.edgeId);
    return;
  }

  const edgePath = getClosestElement(event.target, ".canvas-edge, .canvas-edge-hit");
  if (edgePath?.dataset.edgeId) {
    selectEdge(edgePath.dataset.edgeId);
    return;
  }

  const target = getClosestElement(event.target, ".object-node");
  if (!target) {
    if (state.connectionDraft) {
      cancelConnection();
      return;
    }

    const point = getCanvasPoint(canvasElement, event.clientX, event.clientY);
    state.selectionBox = { start: point, current: point };
    state.inspectorOpen = false;
    render();
    return;
  }

  const item = state.objects.find((entry) => entry.id === target.dataset.objectId);
  if (!item) {
    return;
  }

  state.dragNode = createDragSnapshot({
    objects: state.objects,
    leadId: item.id,
    selectedIds: state.selectedIds,
    pointer: { x: event.clientX, y: event.clientY }
  });
  state.dragMoved = false;
  target.setPointerCapture?.(event.pointerId);
});

canvasElement.addEventListener("click", (event) => {
  const edgeBadge = getClosestElement(event.target, ".canvas-edge-delete-badge");
  if (edgeBadge?.dataset.edgeId) {
    deleteEdgeById(edgeBadge.dataset.edgeId);
  }
});

window.addEventListener("pointermove", (event) => {
  if (state.connectionDraft) {
    state.connectionPreview = {
      fromObjectId: state.connectionDraft.fromObjectId,
      pointer: getCanvasPoint(canvasElement, event.clientX, event.clientY)
    };
    renderCanvas(canvasElement, state);
    return;
  }

  if (state.selectionBox) {
    state.selectionBox.current = getCanvasPoint(canvasElement, event.clientX, event.clientY);
    renderCanvas(canvasElement, state);
    return;
  }

  if (!state.dragNode) {
    return;
  }

  const deltaX = Math.abs(event.clientX - state.dragNode.startX);
  const deltaY = Math.abs(event.clientY - state.dragNode.startY);
  if (!state.dragMoved && (deltaX > 4 || deltaY > 4)) {
    state.dragMoved = true;
    state.inspectorOpen = false;
    renderInspector(detailPanelElement, drawerElement, drawerBackdropElement, state);
  }

  if (!state.dragMoved) {
    return;
  }

  const bounds = canvasElement.getBoundingClientRect();
  applyDragDelta({
    objects: state.objects,
    snapshot: state.dragNode,
    pointer: { x: event.clientX, y: event.clientY },
    bounds: { width: bounds.width, height: bounds.height }
  });
  renderCanvas(canvasElement, state);
});

window.addEventListener("pointerup", (event) => {
  if (state.connectionDraft) {
    const target = event.target instanceof Element ? event.target.closest(".object-node") : null;
    if (target?.dataset.objectId) {
      finishConnection(target.dataset.objectId);
    } else {
      cancelConnection();
    }
    return;
  }

  if (state.selectionBox) {
    const bounds = getSelectionBounds(state.selectionBox.start, state.selectionBox.current);
    const ids = getSelectedObjectIds(state.objects, bounds);
    state.selectionBox = null;
    if (ids.length === 0) {
      clearSelection();
    } else {
      selectObjects(ids);
      setStatus(`오브젝트 ${ids.length}개를 선택했습니다.`);
    }
    return;
  }

  if (!state.dragNode) {
    return;
  }

  if (!state.dragMoved) {
    selectObject(state.dragNode.leadId);
  } else {
    renderCanvas(canvasElement, state);
  }

  state.dragNode = null;
  state.dragMoved = false;
});

detailPanelElement.addEventListener("input", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement)) {
    return;
  }

  const field = target.dataset.field;
  if (field) {
    updateSelectedObject((item) => {
      item[field] = target.type === "number" ? Number(target.value || 0) : target.value;
    });
    return;
  }

  const metaField = target.dataset.metaField;
  if (metaField) {
    updateSelectedObject((item) => {
      item.meta[metaField] = target.type === "number" ? Number(target.value || 0) : target.value;
    });
    return;
  }

  const edgeMetaField = target.dataset.edgeMetaField;
  if (edgeMetaField) {
    updateSelectedEdge((edge) => {
      edge.meta[edgeMetaField] = target.value;
    });
    return;
  }

  const arrayPath = target.dataset.arrayPath;
  const arrayIndex = Number(target.dataset.arrayIndex);
  const arrayKey = target.dataset.arrayKey;
  if (arrayPath === "ipAddresses" && Number.isInteger(arrayIndex) && arrayKey) {
    updateSelectedObject((item) => {
      item.meta.ipAddresses[arrayIndex][arrayKey] = target.value;
    });
  }
});

detailPanelElement.addEventListener("click", (event) => {
  const target = getClosestElement(event.target, "button");
  if (!target) {
    return;
  }

  const addPath = target.dataset.addPath;
  if (addPath === "ipAddresses") {
    updateSelectedObject((item) => {
      item.meta.ipAddresses.push({ type: "service", address: "" });
    });
    return;
  }

  const removePath = target.dataset.removePath;
  const removeIndex = Number(target.dataset.removeIndex);
  if (removePath === "ipAddresses" && Number.isInteger(removeIndex)) {
    updateSelectedObject((item) => {
      item.meta.ipAddresses.splice(removeIndex, 1);
      if (item.meta.ipAddresses.length === 0) {
        item.meta.ipAddresses.push({ type: "service", address: "" });
      }
    });
    return;
  }

  const action = target.dataset.action;
  if (action === "delete-edge") {
    deleteSelectedEdge();
    return;
  }

  if (action === "open-internal-topology" && state.selectedId) {
    openInternalTopology(state.selectedId);
    render();
    return;
  }

  if (action === "focus-group" && state.selectedId && target.dataset.groupKey) {
    openInternalTopology(state.selectedId, target.dataset.groupKey);
    render();
  }
});

topologyElement?.addEventListener("click", (event) => {
  const target = getClosestElement(event.target, "button");
  if (!target) {
    return;
  }

  const action = target.dataset.action;
  if (action === "close-internal-topology") {
    closeInternalTopology();
    render();
    return;
  }

  if (action === "toggle-expert-topology") {
    state.internalTopologyExpertMode = !state.internalTopologyExpertMode;
    render();
    return;
  }

  if (action === "toggle-topology-group" && target.dataset.groupKey) {
    state.internalTopologyExpandedGroup = state.internalTopologyExpandedGroup === target.dataset.groupKey
      ? null
      : target.dataset.groupKey;
    state.internalTopologySelectedItemId = null;
    render();
    return;
  }

  if (action === "select-topology-item" && target.dataset.groupKey && target.dataset.itemId) {
    state.internalTopologyExpandedGroup = target.dataset.groupKey;
    state.internalTopologySelectedItemId = target.dataset.itemId;
    render();
    return;
  }

  if (action === "add-topology-item" && target.dataset.groupKey) {
    const created = updateInternalTopologyHost((host) => {
      const result = createInternalTopologyItem(host, target.dataset.groupKey, {
        parentId: target.dataset.parentId || state.internalTopologySelectedItemId || null
      });
      state.internalTopologyExpandedGroup = result.selectedGroupKey;
      state.internalTopologySelectedItemId = result.selectedItemId;
      return result;
    });
    if (created) {
      setStatus("내부 오브젝트를 추가했습니다.");
      render();
    }
    return;
  }

  if (action === "assign-vm-portgroup" || action === "assign-disk-datastore" || action === "assign-portgroup-vswitch" || action === "assign-uplink-vswitch") {
    assignInternalTopology(action);
    return;
  }

  if (action === "delete-topology-item") {
    const deleted = updateInternalTopologyHost((host) => {
      const result = deleteInternalTopologyItem(host, target.dataset.itemId || state.internalTopologySelectedItemId);
      state.internalTopologyExpandedGroup = result.selectedGroupKey || state.internalTopologyExpandedGroup;
      state.internalTopologySelectedItemId = null;
      return result;
    });
    if (deleted) {
      setStatus("내부 오브젝트를 삭제했습니다.");
      render();
    }
    return;
  }
});

drawerBackdropElement?.addEventListener("click", clearSelection);
drawerCloseButton?.addEventListener("click", clearSelection);
topologyBackdropElement?.addEventListener("click", () => {
  closeInternalTopology();
  render();
});

loadButton?.addEventListener("click", async () => {
  try {
    await handleLoadCanvas();
  } catch (error) {
    setStatus(error.message || "불러오기에 실패했습니다.");
  }
});

saveButton?.addEventListener("click", async () => {
  try {
    await handleSaveCanvas();
  } catch (error) {
    setStatus(error.message || "저장에 실패했습니다.");
  }
});

handleLoadCanvas().catch(() => {
  render();
  setStatus("캔버스를 준비했습니다.");
});
