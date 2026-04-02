import { getVirtualizationGroups, getVirtualizationSummary, isVirtualizationHost } from "./virtualization-host.js";

function renderSimpleField(item, field) {
  const value = item.meta[field.key] ?? "";

  if (field.input === "select") {
    return `
      <label>
        <span>${field.label}</span>
        <select data-meta-field="${field.key}">
          ${field.options
            .map((option) => `<option value="${option}"${String(value) === option ? " selected" : ""}>${option}</option>`)
            .join("")}
        </select>
      </label>
    `;
  }

  const type = field.input === "number" ? "number" : "text";
  return `
    <label>
      <span>${field.label}</span>
      <input data-meta-field="${field.key}" type="${type}" value="${value}" />
    </label>
  `;
}

function renderRepeatableField(item, schema) {
  const rows = (item.meta[schema.key] || [])
    .map(
      (entry, index) => `
        <div class="detail-row">
          <div class="detail-row__fields">
            ${schema.fields
              .map(
                (field) => `
                  <label class="detail-row__field">
                    <span>${field.label}</span>
                    <input
                      data-array-path="${schema.key}"
                      data-array-index="${index}"
                      data-array-key="${field.key}"
                      value="${entry[field.key] ?? ""}"
                    />
                  </label>
                `
              )
              .join("")}
          </div>
          <button type="button" class="button--ghost" data-remove-path="${schema.key}" data-remove-index="${index}">삭제</button>
        </div>
      `
    )
    .join("");

  return `
    <section class="detail-card">
      <div class="detail-card__header">
        <div>
          <div class="detail-section-label">반복 필드</div>
          <h3 class="detail-card__title">${schema.label}</h3>
        </div>
        <button type="button" class="button--ghost" data-add-path="${schema.key}">${schema.addLabel}</button>
      </div>
      ${rows || `<p class="detail-empty">등록된 항목이 없습니다.</p>`}
    </section>
  `;
}

function renderMetaRows(rows) {
  return rows
    .map(
      (row) => `
        <div class="detail-kv">
          <span class="detail-kv__label">${row.label}</span>
          <span class="detail-kv__value">${row.value}</span>
        </div>
      `
    )
    .join("");
}

function renderEditableGrid(item, fields) {
  return `
    <div class="detail-grid">
      ${fields.map((field) => renderSimpleField(item, field)).join("")}
    </div>
  `;
}

function renderVirtualizationInspectorSections(item, registry) {
  const meta = item.meta || {};
  const summary = getVirtualizationSummary(item);
  const groups = getVirtualizationGroups(item);
  const [vmGroup, datastoreGroup, vSwitchGroup] = groups;

  const lookup = new Map((registry.fieldSchema || []).map((field) => [field.key, field]));
  const pick = (...keys) => keys.map((key) => lookup.get(key)).filter(Boolean);

  return `
    <section class="detail-card detail-card--summary">
      <div class="detail-section-label">개요</div>
      <div class="detail-summary-grid">
        ${renderMetaRows([
          { label: "관리 IP", value: summary.managementIp },
          { label: "하이퍼바이저", value: `${summary.hypervisor} ${summary.version}`.trim() },
          { label: "클러스터", value: summary.clusterName },
          { label: "상태", value: summary.status },
          { label: "사용률", value: summary.utilization }
        ])}
      </div>
    </section>

    <section class="detail-card">
      <div class="detail-section-label">기본 정보</div>
      ${renderEditableGrid(item, pick("hostname", "vendor", "model", "managementIp", "hypervisorType", "hypervisorVersion", "clusterName", "status", "managementPlatform"))}
    </section>

    <section class="detail-card">
      <div class="detail-section-label">컴퓨트</div>
      ${renderEditableGrid(item, pick("cpuSockets", "cpuCores", "memoryGb", "nicCount", "hbaCount"))}
    </section>

    <section class="detail-card">
      <div class="detail-card__header">
        <div>
          <div class="detail-section-label">가상 리소스</div>
          <h3 class="detail-card__title">게스트 인벤토리</h3>
          <p class="detail-card__meta">VM ${vmGroup.count}개 · 가동 중 ${Number(meta.poweredOnVmCount ?? 0)}개 · 템플릿 ${Number(meta.templateCount ?? 0)}개</p>
        </div>
      </div>
      ${renderEditableGrid(item, pick("vmCount", "poweredOnVmCount", "templateCount", "utilizationSummary"))}
    </section>

    <section class="detail-card">
      <div class="detail-card__header">
        <div>
          <div class="detail-section-label">네트워크</div>
          <h3 class="detail-card__title">가상 네트워크</h3>
          <p class="detail-card__meta">가상 스위치 ${vSwitchGroup.count}개 · 포트 그룹 ${Number(meta.portGroupCount ?? 0)}개</p>
        </div>
      </div>
      ${renderEditableGrid(item, pick("vSwitchCount", "portGroupCount", "uplinkSummary", "physicalUplinkMappingSummary", "virtualSwitchSummary"))}
    </section>

    <section class="detail-card">
      <div class="detail-card__header">
        <div>
          <div class="detail-section-label">스토리지</div>
          <h3 class="detail-card__title">데이터스토어 현황</h3>
          <p class="detail-card__meta">데이터스토어 ${datastoreGroup.count}개 · 총 ${Number(meta.totalCapacityTb ?? 0)}TB</p>
        </div>
      </div>
      ${renderEditableGrid(item, pick("datastoreCount", "datastoreTypeSummary", "totalCapacityTb", "freeCapacityTb", "datastoreAccessSummary"))}
    </section>

    <section class="detail-card detail-card--muted">
      <div class="detail-card__header">
        <div>
          <div class="detail-section-label">액션</div>
          <h3 class="detail-card__title">내부 보기</h3>
          <p class="detail-card__meta">메인 캔버스를 복잡하게 만들지 않고, 호스트 내부 리소스를 별도로 확인합니다.</p>
        </div>
      </div>
      <div class="detail-action-grid">
        <button type="button" class="button--ghost" data-action="open-internal-topology">내부 토폴로지 열기</button>
        <button type="button" class="button--ghost" data-action="focus-group" data-group-key="vms">가상 머신 보기</button>
        <button type="button" class="button--ghost" data-action="focus-group" data-group-key="datastores">데이터스토어 보기</button>
        <button type="button" class="button--ghost" data-action="focus-group" data-group-key="vswitches">가상 스위치 보기</button>
      </div>
    </section>
  `;
}

export function renderInspectorSections(item, registry) {
  if (isVirtualizationHost(item)) {
    return renderVirtualizationInspectorSections(item, registry);
  }

  const simpleFields = registry.fieldSchema || [];
  const repeatableFields = registry.repeatableSchema || [];

  return `
    <section class="detail-card">
      <div class="detail-section-label">기본 정보</div>
      <div class="detail-grid">
        <label>
          <span>이름</span>
          <input data-field="name" value="${item.name}" />
        </label>
        ${simpleFields.map((field) => renderSimpleField(item, field)).join("")}
      </div>
    </section>
    ${repeatableFields.map((schema) => renderRepeatableField(item, schema)).join("")}
  `;
}

export function renderEdgeInspectorSection(edge, objects) {
  const from = objects.find((item) => item.id === edge.fromObjectId);
  const to = objects.find((item) => item.id === edge.toObjectId);

  return `
    <section class="detail-card">
      <div class="detail-section-label">연결</div>
      <div class="detail-card__header">
        <div>
          <h3 class="detail-card__title">케이블</h3>
          <p class="detail-card__meta">${from?.name || edge.fromObjectId} ↔ ${to?.name || edge.toObjectId}</p>
        </div>
        <button type="button" class="button--danger" data-action="delete-edge" data-edge-id="${edge.id}">삭제</button>
      </div>
      <div class="detail-grid">
        <label>
          <span>케이블 종류</span>
          <select data-edge-meta-field="cableType">
            <option value="LC"${edge.meta?.cableType === "LC" ? " selected" : ""}>LC</option>
            <option value="UTP"${edge.meta?.cableType === "UTP" ? " selected" : ""}>UTP</option>
          </select>
        </label>
        <label>
          <span>속도</span>
          <select data-edge-meta-field="linkSpeed">
            <option value="1G"${edge.meta?.linkSpeed === "1G" ? " selected" : ""}>1G</option>
            <option value="10G"${edge.meta?.linkSpeed === "10G" ? " selected" : ""}>10G</option>
          </select>
        </label>
      </div>
    </section>
  `;
}
