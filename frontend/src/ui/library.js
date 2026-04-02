const CATEGORY_LABELS = {
  compute: "Computing",
  network: "Network",
  storage: "Storage"
};

const ITEM_LABELS = {
  "bare-metal-server": "Bare Metal Server",
  "virtualization-host": "Virtualization Host",
  "container-host": "Container Host",
  "l2-switch": "L2 Switch",
  "l3-switch": "L3 Switch",
  "l4-switch": "L4 Switch",
  firewall: "Firewall",
  "load-balancer": "Load Balancer",
  "san-array": "SAN Storage",
  "nas-array": "NAS Storage"
};

const ITEM_META = {
  "bare-metal-server": "Physical Compute",
  "virtualization-host": "Hypervisor Platform",
  "container-host": "Kubernetes Node",
  "l2-switch": "Switching",
  "l3-switch": "Routing",
  "l4-switch": "ADC",
  firewall: "Security",
  "load-balancer": "Traffic",
  "san-array": "Block Storage",
  "nas-array": "File Storage"
};

export function renderLibrary(paletteElement, catalog) {
  paletteElement.innerHTML = catalog
    .map(
      (section) => `
        <section>
          <div class="mb-2 px-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">${CATEGORY_LABELS[section.category] || section.label}</div>
          <div class="space-y-1.5">
            ${section.items
              .map(
                (item) => `
                  <button type="button" draggable="true" data-object-type="${item.type}" class="library-item">
                    <span class="library-item__title">${ITEM_LABELS[item.type] || item.label}</span>
                    <span class="library-item__meta">${ITEM_META[item.type] || item.libraryMeta}</span>
                  </button>
                `
              )
              .join("")}
          </div>
        </section>
      `
    )
    .join("");
}
