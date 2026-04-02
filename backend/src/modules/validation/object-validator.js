const { CATALOG_MAP } = require("../catalog/object-catalog");

function isBlank(value) {
  return value === undefined || value === null || String(value).trim() === "";
}

function validateObject(item) {
  if (!item.type || !item.name) {
    return "각 오브젝트에는 type과 name이 필요합니다.";
  }

  const schema = CATALOG_MAP[item.type];
  if (!schema) {
    return `지원하지 않는 오브젝트 타입입니다: ${item.type}`;
  }

  const meta = item.meta && typeof item.meta === "object" ? item.meta : {};
  for (const field of schema.requiredMetaFields) {
    if (isBlank(meta[field])) {
      return `${item.type} 오브젝트에는 ${field} 값이 필요합니다.`;
    }
  }

  return null;
}

module.exports = {
  validateObject
};
