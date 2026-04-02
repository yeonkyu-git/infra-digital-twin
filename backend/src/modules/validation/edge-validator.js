function validateEdge(edge, objects) {
  if (!edge || !edge.fromObjectId || !edge.toObjectId) {
    return "edge는 fromObjectId와 toObjectId가 필요합니다";
  }

  if (edge.fromObjectId === edge.toObjectId) {
    return "edge는 동일한 오브젝트를 연결할 수 없습니다";
  }

  const objectIds = new Set(objects.map((item) => item.id));
  if (!objectIds.has(edge.fromObjectId) || !objectIds.has(edge.toObjectId)) {
    return "edge가 참조하는 오브젝트가 존재하지 않습니다";
  }

  const cableType = edge.meta?.cableType;
  if (cableType && !["LC", "UTP"].includes(cableType)) {
    return "cableType은 LC 또는 UTP만 허용됩니다";
  }

  const linkSpeed = edge.meta?.linkSpeed;
  if (linkSpeed && !["1G", "10G"].includes(linkSpeed)) {
    return "linkSpeed는 1G 또는 10G만 허용됩니다";
  }

  return null;
}

module.exports = {
  validateEdge
};
