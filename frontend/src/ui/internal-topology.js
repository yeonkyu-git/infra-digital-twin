const GROUP_DEFINITIONS = [
  { key: "vms", label: "Virtual Machines", itemLabel: "VM", arrayKey: "virtualMachines", addLabel: "Add VM", creatable: true },
  { key: "datastores", label: "Datastores", itemLabel: "Datastore", arrayKey: "datastores", addLabel: "Add Datastore", creatable: true },
  { key: "vswitches", label: "vSwitches", itemLabel: "vSwitch", arrayKey: "virtualSwitches", addLabel: "Add vSwitch", creatable: true },
  { key: "portGroups", label: "Port Groups", itemLabel: "Port Group", arrayKey: "portGroups", addLabel: "Add Port Group", creatable: true },
  { key: "vmDisks", label: "VM Disks", itemLabel: "Disk", arrayKey: "vmDisks", addLabel: "Add Disk", creatable: true },
  { key: "uplinks", label: "Uplinks", itemLabel: "Uplink", arrayKey: "uplinks", addLabel: "Add Uplink", creatable: true }
];

const GROUP_ALIASES = {
  portgroups: "portGroups",
  disks: "vmDisks"
};

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function canonicalGroupKey(groupKey) {
  return GROUP_ALIASES[groupKey] || groupKey || "vms";
}

function getGroupDefinition(groupKey) {
  return GROUP_DEFINITIONS.find((group) => group.key === canonicalGroupKey(groupKey)) || GROUP_DEFINITIONS[0];
}

function getMeta(host) {
  return host?.meta && typeof host.meta === "object" ? host.meta : {};
}

function ensureMetaCollections(meta) {
  for (const group of GROUP_DEFINITIONS) {
    if (!Array.isArray(meta[group.arrayKey])) {
      meta[group.arrayKey] = [];
    }
  }
}

function findById(collection, id) {
  return asArray(collection).find((item) => item?.id === id);
}

function createResourceId(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function uniqueFilter(values) {
  return [...new Set(asArray(values).filter(Boolean))];
}

function uniquePush(collection, value) {
  if (value && !collection.includes(value)) {
    collection.push(value);
  }
}

function recalculateMetaSummary(meta) {
  meta.vmCount = asArray(meta.virtualMachines).length;
  meta.poweredOnVmCount = asArray(meta.virtualMachines).filter((item) => item.powerState && item.powerState !== "off").length;
  meta.datastoreCount = asArray(meta.datastores).length;
  meta.vSwitchCount = asArray(meta.virtualSwitches).length;
  meta.portGroupCount = asArray(meta.portGroups).length;
  meta.virtualSwitchSummary = asArray(meta.virtualSwitches).map((item) => item.name).filter(Boolean).join(", ");
  meta.datastoreTypeSummary = [...new Set(asArray(meta.datastores).map((item) => item.type).filter(Boolean))].join(", ");
  meta.totalCapacityTb = asArray(meta.datastores).reduce((sum, item) => sum + Number(item.capacityTb || 0), 0);
  meta.freeCapacityTb = asArray(meta.datastores).reduce((sum, item) => sum + Number(item.freeTb || 0), 0);
  meta.uplinkSummary = asArray(meta.uplinks).map((item) => item.physicalNicName || item.name).filter(Boolean).join(", ");
}

function buildItemMetaLine(groupKey, item, meta) {
  switch (groupKey) {
    case "vms":
      return [item.guestOsType, item.powerState, item.ipAddresses?.[0]?.address].filter(Boolean).join(" · ");
    case "datastores":
      return [item.type, item.protocol, item.capacityTb ? `${item.capacityTb}TB` : ""].filter(Boolean).join(" · ");
    case "vswitches":
      return [
        item.mtu ? `MTU ${item.mtu}` : "",
        item.portGroupIds?.length ? `PG ${item.portGroupIds.length}` : "",
        item.uplinkIds?.length ? `UP ${item.uplinkIds.length}` : ""
      ].filter(Boolean).join(" · ");
    case "portGroups": {
      const vSwitch = findById(meta.virtualSwitches, item.vSwitchId || item.virtualSwitchId);
      return [`VLAN ${item.vlanId ?? "-"}`, vSwitch?.name].filter(Boolean).join(" · ");
    }
    case "vmDisks": {
      const datastore = findById(meta.datastores, item.datastoreId);
      return [`${item.sizeGb ?? 0}GB`, item.provisioningType, datastore?.name].filter(Boolean).join(" · ");
    }
    case "uplinks":
      return [item.physicalNicName, item.speed, item.target].filter(Boolean).join(" · ");
    default:
      return "";
  }
}

function buildGroupItems(definition, meta) {
  return asArray(meta[definition.arrayKey]).map((item, index) => ({
    id: item.id || `${definition.key}-${index + 1}`,
    label: item.name || item.label || `${definition.itemLabel} ${String(index + 1).padStart(2, "0")}`,
    metaLine: buildItemMetaLine(definition.key, item, meta),
    raw: item
  }));
}

function buildSummaryCards(meta) {
  return [
    { label: "VMs", value: asArray(meta.virtualMachines).length, hint: `${asArray(meta.vmDisks).length} disks attached` },
    { label: "Datastores", value: asArray(meta.datastores).length, hint: `${meta.totalCapacityTb ?? 0}TB total` },
    { label: "vSwitches", value: asArray(meta.virtualSwitches).length, hint: `${asArray(meta.portGroups).length} port groups` }
  ];
}

function buildVmDetail(meta, vm) {
  const disks = asArray(vm.diskIds)
    .map((id) => findById(meta.vmDisks, id))
    .filter(Boolean)
    .map((disk) => {
      const datastore = findById(meta.datastores, disk.datastoreId);
      return `${disk.label || disk.id} · ${disk.sizeGb ?? 0}GB · ${datastore?.name || "Unassigned datastore"}`;
    });

  const portGroups = asArray(vm.portGroupRefs || vm.portGroupIds)
    .map((id) => findById(meta.portGroups, id))
    .filter(Boolean)
    .map((portGroup) => {
      const vSwitch = findById(meta.virtualSwitches, portGroup.vSwitchId || portGroup.virtualSwitchId);
      return `${portGroup.name} · ${vSwitch?.name || "Unassigned vSwitch"}`;
    });

  return {
    title: vm.name || "Virtual Machine",
    subtitle: "VM Detail",
    rows: [
      ["Guest OS", [vm.guestOsType, vm.guestOsVersion].filter(Boolean).join(" ") || "-"],
      ["Power State", vm.powerState || "-"],
      ["Role", vm.role || vm.vmRole || "-"],
      ["vCPU", vm.vcpuCount ?? "-"],
      ["Memory", vm.memoryGb ? `${vm.memoryGb}GB` : "-"]
    ],
    sections: [
      { title: "IP Addresses", items: asArray(vm.ipAddresses).map((entry) => `${entry.type || "IP"} · ${entry.address || "-"}`) },
      { title: "Attached Disks", items: disks },
      { title: "Attached Port Groups", items: portGroups }
    ],
    actions: [
      {
        type: "select-action",
        field: "vm-portgroup",
        label: "Attach Port Group",
        buttonLabel: "Connect",
        options: asArray(meta.portGroups).map((item) => ({ value: item.id, label: item.name || item.id })),
        value: asArray(vm.portGroupRefs || vm.portGroupIds)[0] || "",
        action: "assign-vm-portgroup"
      },
      {
        type: "button-action",
        label: "Storage",
        buttonLabel: "Add Disk",
        action: "add-topology-item",
        groupKey: "vmDisks",
        parentId: vm.id
      }
    ]
  };
}

function buildDatastoreDetail(meta, datastore) {
  const disks = asArray(meta.vmDisks)
    .filter((disk) => disk.datastoreId === datastore.id)
    .map((disk) => `${disk.label || disk.id} · ${disk.sizeGb ?? 0}GB`);

  const consumerIds = new Set([
    ...asArray(datastore.consumerVmIds),
    ...asArray(meta.vmDisks).filter((disk) => disk.datastoreId === datastore.id && disk.vmId).map((disk) => disk.vmId)
  ]);

  const consumers = [...consumerIds].map((id) => findById(meta.virtualMachines, id)).filter(Boolean).map((vm) => vm.name);

  return {
    title: datastore.name || "Datastore",
    subtitle: "Datastore Detail",
    rows: [
      ["Protocol", datastore.protocol || "-"],
      ["Type", datastore.type || "-"],
      ["Capacity", datastore.capacityTb ? `${datastore.capacityTb}TB` : "-"],
      ["Free", datastore.freeTb ? `${datastore.freeTb}TB` : "-"]
    ],
    sections: [
      { title: "Consumer VMs", items: consumers },
      { title: "Stored Disks", items: disks }
    ],
    actions: []
  };
}

function buildVSwitchDetail(meta, vSwitch) {
  const linkedPortGroups = asArray(meta.portGroups).filter((portGroup) => (portGroup.vSwitchId || portGroup.virtualSwitchId) === vSwitch.id);
  const linkedUplinks = asArray(meta.uplinks).filter((uplink) => uplink.virtualSwitchId === vSwitch.id || asArray(vSwitch.uplinkIds).includes(uplink.id));

  return {
    title: vSwitch.name || "vSwitch",
    subtitle: "vSwitch Detail",
    rows: [
      ["MTU", vSwitch.mtu || "-"],
      ["Port Groups", linkedPortGroups.length || 0],
      ["Uplinks", linkedUplinks.length || 0]
    ],
    sections: [
      { title: "Port Groups", items: linkedPortGroups.map((portGroup) => `${portGroup.name} · VLAN ${portGroup.vlanId ?? "-"}`) },
      { title: "Uplinks", items: linkedUplinks.map((uplink) => `${uplink.name} · ${uplink.physicalNicName || "-"} · ${uplink.speed || "-"}`) }
    ],
    actions: [
      {
        type: "button-action",
        label: "Network",
        buttonLabel: "Add Port Group",
        action: "add-topology-item",
        groupKey: "portGroups",
        parentId: vSwitch.id
      },
      {
        type: "button-action",
        label: "Network",
        buttonLabel: "Add Uplink",
        action: "add-topology-item",
        groupKey: "uplinks",
        parentId: vSwitch.id
      }
    ]
  };
}

function buildPortGroupDetail(meta, portGroup) {
  const currentSwitchId = portGroup.vSwitchId || portGroup.virtualSwitchId || "";
  const vSwitch = findById(meta.virtualSwitches, currentSwitchId);
  const attachedVms = asArray(meta.virtualMachines)
    .filter((vm) => asArray(vm.portGroupRefs || vm.portGroupIds).includes(portGroup.id))
    .map((vm) => vm.name);

  return {
    title: portGroup.name || "Port Group",
    subtitle: "Port Group Detail",
    rows: [
      ["VLAN", portGroup.vlanId ?? "-"],
      ["Attached vSwitch", vSwitch?.name || "-"],
      ["Attached VMs", attachedVms.length ? attachedVms.join(", ") : "-"]
    ],
    sections: [],
    actions: [
      {
        type: "select-action",
        field: "portgroup-vswitch",
        label: "Attach vSwitch",
        buttonLabel: "Connect",
        options: asArray(meta.virtualSwitches).map((item) => ({ value: item.id, label: item.name || item.id })),
        value: currentSwitchId,
        action: "assign-portgroup-vswitch"
      }
    ]
  };
}

function buildDiskDetail(meta, disk) {
  const vm = findById(meta.virtualMachines, disk.vmId);
  const datastoreId = disk.datastoreId || "";
  const datastore = findById(meta.datastores, datastoreId);

  return {
    title: disk.label || "VM Disk",
    subtitle: "Disk Detail",
    rows: [
      ["Disk Type", disk.diskType || "-"],
      ["Capacity", disk.sizeGb ? `${disk.sizeGb}GB` : "-"],
      ["Provisioning", disk.provisioningType || "-"],
      ["Attached VM", vm?.name || "-"],
      ["Stored On", datastore?.name || "-"]
    ],
    sections: [],
    actions: [
      {
        type: "select-action",
        field: "disk-datastore",
        label: "Assign Datastore",
        buttonLabel: "Assign",
        options: asArray(meta.datastores).map((item) => ({ value: item.id, label: item.name || item.id })),
        value: datastoreId,
        action: "assign-disk-datastore"
      }
    ]
  };
}

function buildUplinkDetail(meta, uplink) {
  const currentSwitchId = uplink.virtualSwitchId || "";
  const switches = asArray(meta.virtualSwitches)
    .filter((vSwitch) => asArray(vSwitch.uplinkIds).includes(uplink.id) || uplink.virtualSwitchId === vSwitch.id)
    .map((vSwitch) => vSwitch.name);

  return {
    title: uplink.name || "Uplink",
    subtitle: "Uplink Detail",
    rows: [
      ["Physical NIC", uplink.physicalNicName || "-"],
      ["Speed", uplink.speed || "-"],
      ["Attached vSwitch", switches.join(", ") || "-"]
    ],
    sections: [],
    actions: [
      {
        type: "select-action",
        field: "uplink-vswitch",
        label: "Attach vSwitch",
        buttonLabel: "Connect",
        options: asArray(meta.virtualSwitches).map((item) => ({ value: item.id, label: item.name || item.id })),
        value: currentSwitchId,
        action: "assign-uplink-vswitch"
      }
    ]
  };
}

function buildDetailCard(meta, groupKey, selectedItemId) {
  const definition = getGroupDefinition(groupKey);
  const items = buildGroupItems(definition, meta);
  const selected = items.find((item) => item.id === selectedItemId) || items[0];
  if (!selected) {
    return { selectedItemId: null, card: null };
  }

  let card;
  switch (definition.key) {
    case "vms":
      card = buildVmDetail(meta, selected.raw);
      break;
    case "datastores":
      card = buildDatastoreDetail(meta, selected.raw);
      break;
    case "vswitches":
      card = buildVSwitchDetail(meta, selected.raw);
      break;
    case "portGroups":
      card = buildPortGroupDetail(meta, selected.raw);
      break;
    case "vmDisks":
      card = buildDiskDetail(meta, selected.raw);
      break;
    case "uplinks":
      card = buildUplinkDetail(meta, selected.raw);
      break;
    default:
      card = null;
  }

  return {
    selectedItemId: selected.id,
    card: card ? { ...card, groupKey: definition.key, itemId: selected.id } : null
  };
}

function buildRelationItems(meta, detailCard) {
  if (!detailCard) {
    return [];
  }

  const items = [];

  if (detailCard.groupKey === "vms") {
    const vm = findById(meta.virtualMachines, detailCard.itemId);
    for (const diskId of asArray(vm?.diskIds)) {
      const disk = findById(meta.vmDisks, diskId);
      if (disk) {
        items.push({ type: "Disk", title: disk.label || disk.id, meta: `${disk.sizeGb ?? 0}GB` });
      }
    }
    for (const portGroupId of asArray(vm?.portGroupRefs || vm?.portGroupIds)) {
      const portGroup = findById(meta.portGroups, portGroupId);
      if (portGroup) {
        items.push({ type: "Port Group", title: portGroup.name, meta: `VLAN ${portGroup.vlanId ?? "-"}` });
      }
    }
  } else if (detailCard.groupKey === "datastores") {
    const datastore = findById(meta.datastores, detailCard.itemId);
    for (const vm of asArray(meta.virtualMachines)) {
      const consumes = asArray(vm.diskIds).some((diskId) => findById(meta.vmDisks, diskId)?.datastoreId === datastore?.id);
      if (consumes) {
        items.push({ type: "VM", title: vm.name, meta: vm.guestOsType || "" });
      }
    }
  } else if (detailCard.groupKey === "vswitches") {
    const vSwitch = findById(meta.virtualSwitches, detailCard.itemId);
    for (const portGroup of asArray(meta.portGroups).filter((item) => (item.vSwitchId || item.virtualSwitchId) === vSwitch?.id)) {
      items.push({ type: "Port Group", title: portGroup.name, meta: `VLAN ${portGroup.vlanId ?? "-"}` });
    }
    for (const uplink of asArray(meta.uplinks).filter((item) => item.virtualSwitchId === vSwitch?.id || asArray(vSwitch?.uplinkIds).includes(item.id))) {
      items.push({ type: "Uplink", title: uplink.name, meta: uplink.speed || "" });
    }
  } else if (detailCard.groupKey === "portGroups") {
    const portGroup = findById(meta.portGroups, detailCard.itemId);
    const vSwitch = findById(meta.virtualSwitches, portGroup?.vSwitchId || portGroup?.virtualSwitchId);
    if (vSwitch) {
      items.push({ type: "vSwitch", title: vSwitch.name, meta: `MTU ${vSwitch.mtu || "-"}` });
    }
    for (const vm of asArray(meta.virtualMachines).filter((item) => asArray(item.portGroupRefs || item.portGroupIds).includes(portGroup?.id))) {
      items.push({ type: "VM", title: vm.name, meta: vm.guestOsType || "" });
    }
  } else if (detailCard.groupKey === "vmDisks") {
    const disk = findById(meta.vmDisks, detailCard.itemId);
    const vm = findById(meta.virtualMachines, disk?.vmId);
    const datastore = findById(meta.datastores, disk?.datastoreId);
    if (vm) {
      items.push({ type: "VM", title: vm.name, meta: vm.guestOsType || "" });
    }
    if (datastore) {
      items.push({ type: "Datastore", title: datastore.name, meta: datastore.protocol || "" });
    }
  } else if (detailCard.groupKey === "uplinks") {
    const uplink = findById(meta.uplinks, detailCard.itemId);
    for (const vSwitch of asArray(meta.virtualSwitches).filter((item) => asArray(item.uplinkIds).includes(uplink?.id) || uplink?.virtualSwitchId === item.id)) {
      items.push({ type: "vSwitch", title: vSwitch.name, meta: `MTU ${vSwitch.mtu || "-"}` });
    }
  }

  return items;
}

function renderRows(rows) {
  return rows.map(([label, value]) => `
    <div class="topology-detail-row">
      <strong>${escapeHtml(label)}</strong>
      <span>${escapeHtml(value)}</span>
    </div>
  `).join("");
}

function renderSection(section) {
  const items = section.items?.length ? section.items : ["No data yet."];
  return `
    <section class="topology-detail-section">
      <h4 class="topology-detail-section__title">${escapeHtml(section.title)}</h4>
      <div class="topology-detail-items">
        ${items.map((item) => `<div class="topology-detail-item">${escapeHtml(item)}</div>`).join("")}
      </div>
    </section>
  `;
}

function renderAction(action) {
  if (action.type === "button-action") {
    return `
      <div class="topology-action">
        <div class="topology-action__label">${escapeHtml(action.label)}</div>
        <button
          type="button"
          class="studio-button studio-button--ghost studio-button--small"
          data-action="${escapeHtml(action.action)}"
          data-group-key="${escapeHtml(action.groupKey)}"
          data-parent-id="${escapeHtml(action.parentId || "")}"
        >
          ${escapeHtml(action.buttonLabel)}
        </button>
      </div>
    `;
  }

  if (action.type === "select-action") {
    return `
      <div class="topology-action topology-action--select">
        <label class="topology-action__label" for="${escapeHtml(action.field)}">${escapeHtml(action.label)}</label>
        <div class="topology-action__controls">
          <select class="topology-action__select" id="${escapeHtml(action.field)}" data-topology-field="${escapeHtml(action.field)}">
            <option value="">Select</option>
            ${action.options.map((option) => `
              <option value="${escapeHtml(option.value)}"${option.value === action.value ? " selected" : ""}>${escapeHtml(option.label)}</option>
            `).join("")}
          </select>
          <button
            type="button"
            class="studio-button studio-button--ghost studio-button--small"
            data-action="${escapeHtml(action.action)}"
            data-field="${escapeHtml(action.field)}"
          >
            ${escapeHtml(action.buttonLabel)}
          </button>
        </div>
      </div>
    `;
  }

  return "";
}

function renderRelationStage(model) {
  if (!model.detailCard) {
    return `
      <section class="topology-stage">
        <div class="topology-stage__empty">
          <p class="topology-overlay__eyebrow">Relation stage</p>
          <h3>Select an internal object to inspect its relationships.</h3>
        </div>
      </section>
    `;
  }

  return `
    <section class="topology-stage">
      <div class="topology-stage__hero">
        <p class="topology-overlay__eyebrow">Relation stage</p>
        <div class="topology-stage__focus">
          <span class="topology-stage__focus-type">${escapeHtml(getGroupDefinition(model.detailCard.groupKey).label)}</span>
          <h3 class="topology-stage__focus-title">${escapeHtml(model.detailCard.title)}</h3>
          <p class="topology-stage__focus-meta">${escapeHtml(model.detailCard.subtitle)}</p>
        </div>
      </div>
      <div class="topology-stage__relations">
        ${model.relationItems.length
          ? model.relationItems.map((item) => `
              <article class="topology-relation-card">
                <div class="topology-relation-card__type">${escapeHtml(item.type)}</div>
                <div class="topology-relation-card__title">${escapeHtml(item.title)}</div>
                <div class="topology-relation-card__meta">${escapeHtml(item.meta || "-")}</div>
              </article>
            `).join("")
          : `<div class="topology-stage__empty-hint">No related objects are linked yet.</div>`}
      </div>
    </section>
  `;
}

function renderDetailPanel(detailCard) {
  if (!detailCard) {
    return `
      <section class="topology-summary-card topology-summary-card--detail">
        <div class="topology-summary-card__header">
          <div>
            <p class="topology-overlay__eyebrow">Details</p>
            <h3 class="topology-summary-card__title">No object selected</h3>
          </div>
        </div>
      </section>
    `;
  }

  return `
    <section class="topology-summary-card topology-summary-card--detail">
      <div class="topology-summary-card__header">
        <div>
          <p class="topology-overlay__eyebrow">Details</p>
          <h3 class="topology-summary-card__title">${escapeHtml(detailCard.title)}</h3>
          <p class="topology-summary-card__body">${escapeHtml(detailCard.subtitle)}</p>
        </div>
        <button
          type="button"
          class="studio-button studio-button--ghost studio-button--small"
          data-action="delete-topology-item"
          data-group-key="${escapeHtml(detailCard.groupKey)}"
          data-item-id="${escapeHtml(detailCard.itemId)}"
        >
          Delete
        </button>
      </div>
      <div class="topology-detail-grid topology-detail-grid--single">
        <section class="topology-detail-section">
          <h4 class="topology-detail-section__title">Properties</h4>
          <div class="topology-detail-rows">${renderRows(detailCard.rows)}</div>
        </section>
        ${detailCard.sections.map(renderSection).join("")}
        ${detailCard.actions?.length ? `
          <section class="topology-detail-section">
            <h4 class="topology-detail-section__title">Actions</h4>
            <div class="topology-detail-actions">${detailCard.actions.map(renderAction).join("")}</div>
          </section>
        ` : ""}
      </div>
    </section>
  `;
}

export function buildInternalTopologyModel(host, options = {}) {
  const meta = getMeta(host);
  ensureMetaCollections(meta);
  recalculateMetaSummary(meta);

  const selectedGroupKey = canonicalGroupKey(options.selectedGroupKey || "vms");
  const groups = GROUP_DEFINITIONS.map((definition) => {
    const items = buildGroupItems(definition, meta);
    return {
      ...definition,
      count: items.length,
      expanded: definition.key === selectedGroupKey,
      items
    };
  });

  const detail = buildDetailCard(meta, selectedGroupKey, options.selectedItemId);

  return {
    host: {
      id: host?.id || "",
      name: meta.hostname || host?.name || "Virtualization Host"
    },
    summaryCards: buildSummaryCards(meta),
    selectedGroupKey,
    selectedItemId: detail.selectedItemId,
    expertMode: Boolean(options.expertMode),
    groups,
    detailCard: detail.card,
    relationItems: buildRelationItems(meta, detail.card),
    expertPlaceholder: {
      title: "Expert relation view",
      body: "VM -> Port Group -> vSwitch -> Uplink and VM -> Disk -> Datastore can be expanded into a richer graph later."
    }
  };
}

export function renderInternalTopologyOverlay(host, options = {}) {
  const model = buildInternalTopologyModel(host, options);

  return `
    <div class="topology-dialog">
      <div class="topology-overlay__shell topology-overlay__shell--studio">
        <header class="topology-overlay__header">
          <div>
            <p class="topology-overlay__eyebrow">Internal topology</p>
            <h2 class="topology-overlay__title">${escapeHtml(model.host.name)}</h2>
            <p class="topology-overlay__meta">Inspect and edit virtualization resources without exposing them on the main canvas.</p>
          </div>
          <div class="topology-overlay__actions">
            <button type="button" class="studio-button studio-button--ghost studio-button--small" data-action="toggle-expert-topology">
              ${model.expertMode ? "Hide expert mode" : "Show expert mode"}
            </button>
            <button type="button" class="studio-button studio-button--ghost studio-button--small" data-action="close-internal-topology">Close</button>
          </div>
        </header>

        <div class="topology-overlay__body topology-overlay__body--studio">
          <section class="topology-summary-strip">
            ${model.summaryCards.map((card) => `
              <article class="topology-summary-tile">
                <div class="topology-summary-tile__label">${escapeHtml(card.label)}</div>
                <div class="topology-summary-tile__value">${escapeHtml(card.value)}</div>
                <div class="topology-summary-tile__hint">${escapeHtml(card.hint)}</div>
              </article>
            `).join("")}
          </section>

          <div class="topology-layout">
            <section class="topology-sidebar">
              <div class="topology-sidebar__head">
                <p class="topology-overlay__eyebrow">Navigator</p>
                <h3 class="topology-summary-card__title">Internal objects</h3>
              </div>
              <div class="topology-group-grid topology-group-grid--stack">
                ${model.groups.map((group) => `
                  <article class="topology-group${group.expanded ? " is-expanded" : ""}">
                    <button type="button" class="topology-group__button" data-action="toggle-topology-group" data-group-key="${group.key}">
                      <div>
                        <div class="topology-group__label">${escapeHtml(group.label)}</div>
                        <div class="topology-group__detail">${escapeHtml(group.count)} registered</div>
                      </div>
                      <div class="topology-group__summary-count">${escapeHtml(group.count)}</div>
                    </button>
                    ${group.expanded ? `
                      <div class="topology-group__panel">
                        ${group.creatable ? `
                          <div class="topology-group__panel-actions">
                            <button type="button" class="studio-button studio-button--ghost studio-button--small" data-action="add-topology-item" data-group-key="${group.key}">
                              ${escapeHtml(group.addLabel)}
                            </button>
                          </div>
                        ` : ""}
                        <div class="topology-list">
                          ${group.items.length
                            ? group.items.map((item) => `
                                <button
                                  type="button"
                                  class="topology-list__item${model.selectedItemId === item.id ? " is-selected" : ""}"
                                  data-action="select-topology-item"
                                  data-group-key="${group.key}"
                                  data-item-id="${escapeHtml(item.id)}"
                                >
                                  <span class="topology-list__title">${escapeHtml(item.label)}</span>
                                  <span class="topology-list__meta">${escapeHtml(item.metaLine || "No detail yet")}</span>
                                </button>
                              `).join("")
                            : `<div class="topology-list__empty">No ${escapeHtml(group.label.toLowerCase())} yet.</div>`}
                        </div>
                      </div>
                    ` : ""}
                  </article>
                `).join("")}
              </div>
            </section>

            ${renderRelationStage(model)}
            ${renderDetailPanel(model.detailCard)}
          </div>

          ${model.expertMode ? `
            <section class="topology-summary-card topology-summary-card--muted">
              <div class="topology-summary-card__header">
                <div>
                  <p class="topology-overlay__eyebrow">Expert mode</p>
                  <h3 class="topology-summary-card__title">${escapeHtml(model.expertPlaceholder.title)}</h3>
                  <p class="topology-summary-card__body">${escapeHtml(model.expertPlaceholder.body)}</p>
                </div>
              </div>
            </section>
          ` : ""}
        </div>
      </div>
    </div>
  `;
}

function addItemToCollection(meta, arrayKey, item) {
  ensureMetaCollections(meta);
  meta[arrayKey].push(item);
}

export function createInternalTopologyItem(host, groupKey, options = {}) {
  const meta = getMeta(host);
  ensureMetaCollections(meta);
  const definition = getGroupDefinition(groupKey);

  let item;

  if (definition.key === "vms") {
    item = {
      id: createResourceId("vm"),
      name: `Virtual Machine ${meta.virtualMachines.length + 1}`,
      guestOsType: "Linux",
      guestOsVersion: "Ubuntu 24.04",
      powerState: "off",
      vcpuCount: 2,
      memoryGb: 4,
      ipAddresses: [{ type: "service", address: "" }],
      diskIds: [],
      portGroupRefs: []
    };
  } else if (definition.key === "datastores") {
    item = {
      id: createResourceId("ds"),
      name: `Datastore ${meta.datastores.length + 1}`,
      type: "VMFS",
      protocol: "FC",
      capacityTb: 10,
      freeTb: 10,
      consumerVmIds: [],
      consumerDiskIds: []
    };
  } else if (definition.key === "vswitches") {
    item = {
      id: createResourceId("vsw"),
      name: `vSwitch${meta.virtualSwitches.length + 1}`,
      mtu: 1500,
      uplinkIds: [],
      portGroupIds: []
    };
  } else if (definition.key === "portGroups") {
    const parentSwitchId = options.parentId || meta.virtualSwitches[0]?.id || "";
    item = {
      id: createResourceId("pg"),
      name: `Port Group ${meta.portGroups.length + 1}`,
      virtualSwitchId: parentSwitchId,
      vSwitchId: parentSwitchId,
      vlanId: 100 + meta.portGroups.length,
      networkPurpose: ""
    };
  } else if (definition.key === "vmDisks") {
    const parentVmId = options.parentId || meta.virtualMachines[0]?.id || "";
    item = {
      id: createResourceId("disk"),
      vmId: parentVmId,
      label: `Hard disk ${meta.vmDisks.length + 1}`,
      sizeGb: 100,
      provisioningType: "thin",
      diskType: "vmdk",
      datastoreId: ""
    };
  } else if (definition.key === "uplinks") {
    const parentSwitchId = options.parentId || meta.virtualSwitches[0]?.id || "";
    item = {
      id: createResourceId("uplink"),
      name: `Uplink ${meta.uplinks.length + 1}`,
      physicalNicName: `vmnic${meta.uplinks.length}`,
      speed: "10G",
      virtualSwitchId: parentSwitchId
    };
  } else {
    return { selectedGroupKey: definition.key, selectedItemId: null };
  }

  addItemToCollection(meta, definition.arrayKey, item);

  if (definition.key === "portGroups" && item.virtualSwitchId) {
    const vSwitch = findById(meta.virtualSwitches, item.virtualSwitchId);
    if (vSwitch) {
      vSwitch.portGroupIds = uniqueFilter(vSwitch.portGroupIds);
      uniquePush(vSwitch.portGroupIds, item.id);
    }
  }

  if (definition.key === "vmDisks" && item.vmId) {
    const vm = findById(meta.virtualMachines, item.vmId);
    if (vm) {
      vm.diskIds = uniqueFilter(vm.diskIds);
      uniquePush(vm.diskIds, item.id);
    }
  }

  if (definition.key === "uplinks" && item.virtualSwitchId) {
    const vSwitch = findById(meta.virtualSwitches, item.virtualSwitchId);
    if (vSwitch) {
      vSwitch.uplinkIds = uniqueFilter(vSwitch.uplinkIds);
      uniquePush(vSwitch.uplinkIds, item.id);
    }
  }

  recalculateMetaSummary(meta);
  return { selectedGroupKey: definition.key, selectedItemId: item.id };
}

export function updateInternalTopologyAssignment(host, assignment) {
  const meta = getMeta(host);
  ensureMetaCollections(meta);

  const { sourceGroupKey, sourceItemId, relation, targetId } = assignment;

  if (sourceGroupKey === "vms" && relation === "portGroup") {
    const vm = findById(meta.virtualMachines, sourceItemId);
    if (vm) {
      vm.portGroupRefs = targetId ? [targetId] : [];
      vm.portGroupIds = targetId ? [targetId] : [];
    }
  }

  if (sourceGroupKey === "vmDisks" && relation === "datastore") {
    const disk = findById(meta.vmDisks, sourceItemId);
    if (disk) {
      for (const datastore of meta.datastores) {
        datastore.consumerDiskIds = asArray(datastore.consumerDiskIds).filter((id) => id !== sourceItemId);
      }
      disk.datastoreId = targetId || "";
      const datastore = findById(meta.datastores, targetId);
      if (datastore) {
        datastore.consumerDiskIds = uniqueFilter(datastore.consumerDiskIds);
        uniquePush(datastore.consumerDiskIds, sourceItemId);
      }
    }
  }

  if (sourceGroupKey === "portGroups" && relation === "vSwitch") {
    const portGroup = findById(meta.portGroups, sourceItemId);
    if (portGroup) {
      for (const vSwitch of meta.virtualSwitches) {
        vSwitch.portGroupIds = asArray(vSwitch.portGroupIds).filter((id) => id !== sourceItemId);
      }
      portGroup.virtualSwitchId = targetId || "";
      portGroup.vSwitchId = targetId || "";
      const nextSwitch = findById(meta.virtualSwitches, targetId);
      if (nextSwitch) {
        nextSwitch.portGroupIds = uniqueFilter(nextSwitch.portGroupIds);
        uniquePush(nextSwitch.portGroupIds, sourceItemId);
      }
    }
  }

  if (sourceGroupKey === "uplinks" && relation === "vSwitch") {
    const uplink = findById(meta.uplinks, sourceItemId);
    if (uplink) {
      for (const vSwitch of meta.virtualSwitches) {
        vSwitch.uplinkIds = asArray(vSwitch.uplinkIds).filter((id) => id !== sourceItemId);
      }
      uplink.virtualSwitchId = targetId || "";
      const nextSwitch = findById(meta.virtualSwitches, targetId);
      if (nextSwitch) {
        nextSwitch.uplinkIds = uniqueFilter(nextSwitch.uplinkIds);
        uniquePush(nextSwitch.uplinkIds, sourceItemId);
      }
    }
  }

  recalculateMetaSummary(meta);
}

export function deleteInternalTopologyItem(host, itemId) {
  const meta = getMeta(host);
  ensureMetaCollections(meta);

  const vm = findById(meta.virtualMachines, itemId);
  if (vm) {
    const diskIds = new Set(asArray(vm.diskIds));
    meta.virtualMachines = meta.virtualMachines.filter((item) => item.id !== itemId);
    meta.vmDisks = meta.vmDisks.filter((disk) => !diskIds.has(disk.id));
    for (const datastore of meta.datastores) {
      datastore.consumerVmIds = asArray(datastore.consumerVmIds).filter((id) => id !== itemId);
      datastore.consumerDiskIds = asArray(datastore.consumerDiskIds).filter((id) => !diskIds.has(id));
    }
    recalculateMetaSummary(meta);
    return { selectedGroupKey: "vms", selectedItemId: null };
  }

  const datastore = findById(meta.datastores, itemId);
  if (datastore) {
    meta.datastores = meta.datastores.filter((item) => item.id !== itemId);
    for (const disk of meta.vmDisks) {
      if (disk.datastoreId === itemId) {
        disk.datastoreId = "";
      }
    }
    recalculateMetaSummary(meta);
    return { selectedGroupKey: "datastores", selectedItemId: null };
  }

  const vSwitch = findById(meta.virtualSwitches, itemId);
  if (vSwitch) {
    meta.virtualSwitches = meta.virtualSwitches.filter((item) => item.id !== itemId);
    for (const portGroup of meta.portGroups) {
      if ((portGroup.virtualSwitchId || portGroup.vSwitchId) === itemId) {
        portGroup.virtualSwitchId = "";
        portGroup.vSwitchId = "";
      }
    }
    for (const uplink of meta.uplinks) {
      if (uplink.virtualSwitchId === itemId) {
        uplink.virtualSwitchId = "";
      }
    }
    recalculateMetaSummary(meta);
    return { selectedGroupKey: "vswitches", selectedItemId: null };
  }

  const portGroup = findById(meta.portGroups, itemId);
  if (portGroup) {
    meta.portGroups = meta.portGroups.filter((item) => item.id !== itemId);
    for (const vmEntry of meta.virtualMachines) {
      vmEntry.portGroupRefs = asArray(vmEntry.portGroupRefs).filter((id) => id !== itemId);
      vmEntry.portGroupIds = asArray(vmEntry.portGroupIds).filter((id) => id !== itemId);
    }
    for (const switchEntry of meta.virtualSwitches) {
      switchEntry.portGroupIds = asArray(switchEntry.portGroupIds).filter((id) => id !== itemId);
    }
    recalculateMetaSummary(meta);
    return { selectedGroupKey: "portGroups", selectedItemId: null };
  }

  const disk = findById(meta.vmDisks, itemId);
  if (disk) {
    meta.vmDisks = meta.vmDisks.filter((item) => item.id !== itemId);
    const parentVm = findById(meta.virtualMachines, disk.vmId);
    if (parentVm) {
      parentVm.diskIds = asArray(parentVm.diskIds).filter((id) => id !== itemId);
    }
    for (const datastoreEntry of meta.datastores) {
      datastoreEntry.consumerDiskIds = asArray(datastoreEntry.consumerDiskIds).filter((id) => id !== itemId);
    }
    recalculateMetaSummary(meta);
    return { selectedGroupKey: "vmDisks", selectedItemId: null };
  }

  const uplink = findById(meta.uplinks, itemId);
  if (uplink) {
    meta.uplinks = meta.uplinks.filter((item) => item.id !== itemId);
    for (const switchEntry of meta.virtualSwitches) {
      switchEntry.uplinkIds = asArray(switchEntry.uplinkIds).filter((id) => id !== itemId);
    }
    recalculateMetaSummary(meta);
    return { selectedGroupKey: "uplinks", selectedItemId: null };
  }

  recalculateMetaSummary(meta);
  return { selectedGroupKey: "vms", selectedItemId: null };
}

export function renderInternalTopology(topologyElement, backdropElement, state) {
  if (!topologyElement || !backdropElement) {
    return;
  }

  const host = state.objects.find((item) => item.id === state.internalTopologyObjectId && item.type === "virtualization-host");
  const isOpen = Boolean(state.internalTopologyOpen && host);

  topologyElement.classList.toggle("is-open", isOpen);
  backdropElement.classList.toggle("is-open", isOpen);

  if (!isOpen) {
    topologyElement.innerHTML = "";
    return;
  }

  topologyElement.innerHTML = renderInternalTopologyOverlay(host, {
    selectedGroupKey: state.internalTopologyExpandedGroup || "vms",
    selectedItemId: state.internalTopologySelectedItemId,
    expertMode: state.internalTopologyExpertMode
  });
}
