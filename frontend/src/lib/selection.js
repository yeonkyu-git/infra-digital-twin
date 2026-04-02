export function getSelectionBounds(start, current) {
  return {
    left: Math.min(start.x, current.x),
    top: Math.min(start.y, current.y),
    right: Math.max(start.x, current.x),
    bottom: Math.max(start.y, current.y)
  };
}

function intersects(a, b) {
  return a.left <= b.right && a.right >= b.left && a.top <= b.bottom && a.bottom >= b.top;
}

export function getSelectedObjectIds(objects, bounds, nodeSize = { width: 124, height: 118 }) {
  return objects
    .filter((item) =>
      intersects(bounds, {
        left: item.position.x,
        top: item.position.y,
        right: item.position.x + nodeSize.width,
        bottom: item.position.y + nodeSize.height
      })
    )
    .map((item) => item.id);
}
