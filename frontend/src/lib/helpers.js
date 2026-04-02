export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function getClosestElement(target, selector) {
  return target instanceof Element ? target.closest(selector) : null;
}

export function getCanvasPoint(canvasElement, clientX, clientY) {
  const bounds = canvasElement.getBoundingClientRect();
  return {
    x: clamp(clientX - bounds.left, 32, Math.max(32, bounds.width - 148)),
    y: clamp(clientY - bounds.top, 32, Math.max(32, bounds.height - 148))
  };
}
