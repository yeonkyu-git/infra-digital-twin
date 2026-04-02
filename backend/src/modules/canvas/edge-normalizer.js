const { randomUUID } = require("node:crypto");

function normalizeEdge(input) {
  return {
    id: input.id || randomUUID(),
    type: String(input.type || "cable").trim() || "cable",
    fromObjectId: String(input.fromObjectId || "").trim(),
    toObjectId: String(input.toObjectId || "").trim(),
    status: String(input.status || "connected").trim() || "connected",
    meta: {
      cableType: String(input.meta?.cableType || "LC").trim() || "LC",
      linkSpeed: String(input.meta?.linkSpeed || "10G").trim() || "10G"
    },
    createdAt: input.createdAt || new Date().toISOString()
  };
}

module.exports = {
  normalizeEdge
};
