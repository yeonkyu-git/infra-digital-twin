import { clamp } from "./helpers.js";

export function createDragSnapshot({ objects, leadId, selectedIds, pointer }) {
  const ids = selectedIds.includes(leadId) ? [...selectedIds] : [leadId];
  const frozenIds = ids.filter((id, index) => ids.indexOf(id) === index);

  return {
    leadId,
    ids: frozenIds,
    startX: pointer.x,
    startY: pointer.y,
    origins: frozenIds
      .map((id) => {
        const item = objects.find((entry) => entry.id === id);
        return item ? { id, x: item.position.x, y: item.position.y } : null;
      })
      .filter(Boolean)
  };
}

export function applyDragDelta({ objects, snapshot, pointer, bounds, margin = 32, nodeSize = { width: 148, height: 148 } }) {
  if (!snapshot) {
    return;
  }

  const deltaX = pointer.x - snapshot.startX;
  const deltaY = pointer.y - snapshot.startY;
  const maxX = Math.max(margin, bounds.width - nodeSize.width);
  const maxY = Math.max(margin, bounds.height - nodeSize.height);

  for (const origin of snapshot.origins) {
    const item = objects.find((entry) => entry.id === origin.id);
    if (!item) {
      continue;
    }

    item.position.x = clamp(origin.x + deltaX, margin, maxX);
    item.position.y = clamp(origin.y + deltaY, margin, maxY);
  }
}
