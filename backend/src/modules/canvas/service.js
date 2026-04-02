const { ensureDatabase, readCanvas, writeCanvas } = require("../../db");
const { normalizeCanvasPayload, validateCanvasPayload } = require("./normalizer");
const { validateObject } = require("../validation/object-validator");
const { validateEdge } = require("../validation/edge-validator");

const db = ensureDatabase();

function getCanvas() {
  return readCanvas(db);
}

function saveCanvas(payload) {
  const validationError = validateCanvasPayload(payload);
  if (validationError) {
    return {
      ok: false,
      error: validationError
    };
  }

  const canvas = normalizeCanvasPayload(payload);
  for (const item of canvas.objects) {
    const objectError = validateObject(item);
    if (objectError) {
      return {
        ok: false,
        error: objectError
      };
    }
  }

  for (const edge of canvas.edges || []) {
    const edgeError = validateEdge(edge, canvas.objects);
    if (edgeError) {
      return {
        ok: false,
        error: edgeError
      };
    }
  }

  return {
    ok: true,
    canvas: writeCanvas(db, canvas)
  };
}

module.exports = {
  getCanvas,
  saveCanvas
};
