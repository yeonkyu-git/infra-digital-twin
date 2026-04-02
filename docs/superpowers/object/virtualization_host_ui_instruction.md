# Virtualization Host UX / IA Instruction for Codex

## Goal

Refine the Infrastructure Studio digital twin UI so that virtualization-related objects do **not** overload the main canvas.

The product should remain:

- equipment-centric
- connection-centric
- canvas-friendly
- progressively explorable

This instruction applies specifically to the **Computing > Virtualization Host** object type.

---

## Core Decision

`VM`, `Datastore`, and `vSwitch` must **not** be first-class objects on the main canvas by default.

The main canvas should continue to show only the primary infrastructure topology:

- Bare Metal Server
- Virtualization Host
- Container Host
- Network devices
- Storage devices
- Security devices

For virtualization, the **Virtualization Host** remains the primary visible node.

Internal virtualization elements such as:

- VM
- Datastore
- vSwitch
- Port Group
- Uplink mapping

must be treated as **internal layers of the Virtualization Host**, not default top-level canvas nodes.

---

## UX Principle

The UX should follow a **progressive disclosure** model.

Users must be able to understand the topology in this order:

1. physical / equipment topology
2. virtualization host summary
3. internal virtualization resources
4. advanced internal network/storage topology

Do not expose all virtualization internals at once.

---

## Required UX Model

### 1. Main Canvas

The main canvas should only show the `Virtualization Host` node.

Example visible node:
- `esxi-01`
- type label: `Virtualization Host`

Recommended compact badges on the node:
- `VM 12`
- `DS 3`
- `vSW 2`

These badges are summary indicators only.
They must not expand automatically unless the user explicitly requests it.

### 2. Inspector Panel

When a `Virtualization Host` is selected, the right inspector should show structured tabs or sections.

Recommended structure:

#### Overview
- Name
- Vendor
- Model
- Management IP
- Hypervisor Type
- Hypervisor Version
- Cluster Name
- Status

#### Compute
- CPU sockets
- CPU cores
- Memory
- NIC count
- HBA count

#### Virtual Resources
- VM count
- Powered on VM count
- Template count
- Resource utilization summary

#### Network
- vSwitch count
- Port Group count
- Uplink summary
- Physical uplink mapping summary

#### Storage
- Datastore count
- Datastore type summary
- Total capacity
- Free capacity
- Access protocol summary

#### Actions
- View VMs
- View Datastores
- View Virtual Network
- Open Internal Topology

### 3. Internal View

The user must be able to open a **secondary internal view** for a virtualization host.

This can be implemented as one of the following:

- drill-down sub-canvas
- side drawer with topology mode
- modal topology overlay

Preferred option: **sub-canvas / internal canvas**

Reason:
- preserves the clarity of the main physical topology
- allows reuse of the same pattern later for Kubernetes and Storage internals
- avoids permanent clutter on the main canvas

---

## Internal View Behavior

The internal view should still use progressive disclosure.

### Level A: Summary Groups
Show grouped internal objects first:

- `VMs (12)`
- `Datastores (3)`
- `vSwitches (2)`

### Level B: Expanded Lists
When the user clicks a summary group, show individual objects.

Examples:
- `vm-app-01`
- `vm-db-01`
- `datastore-prod-01`
- `datastore-dev-01`
- `vSwitch0`
- `vSwitch1`

### Level C: Expert Topology
Only in advanced mode, show relationships such as:

- VM -> Port Group
- Port Group -> vSwitch
- vSwitch -> Uplink NIC
- Host -> Datastore

This must not be the default.

---

## Object Modeling Rule

The virtualization-related internal entities should be modeled as **child resources** of `Virtualization Host`.

### Main object
- `virtualization_host`

### Child resource groups
- `virtual_machines`
- `datastores`
- `virtual_switches`
- `port_groups`
- `uplinks`

Do not model these child resources as default peer objects on the same level as:
- switch
- firewall
- storage array
- bare metal server

unless the user explicitly opens the internal view.

---

## Information Architecture Rule

The UI must separate:

### A. Primary topology layer
Used for:
- site / rack / host / network / storage relationships
- cable and equipment understanding
- infra architecture communication

### B. Internal virtualization layer
Used for:
- virtual machine inventory
- virtual switching
- logical storage usage
- host internals

This separation is mandatory to avoid canvas overload.

---

## UI Modernization Direction

The current direction risks feeling visually old if the product relies too heavily on:
- boxed side panels
- heavy borders
- dense dark blocks
- small identical cards
- low information hierarchy

The updated UI should feel more modern, lighter, and more productized.

### Recommended visual direction

#### 1. Stronger information hierarchy
Use clearer differences between:
- page title
- section label
- object title
- metadata
- actionable controls

Avoid making all text appear visually similar.

#### 2. Softer panels
Reduce the “dashboard box” feeling.
Prefer:
- lighter borders
- more spacing
- subtle layered surfaces
- fewer hard separators

#### 3. Better object cards on canvas
Current object cards should evolve from generic rounded boxes into clearer semantic nodes.

Recommended node structure:
- icon / abbreviation
- object name
- object type
- 2 to 3 summary metrics

Example:
- `esxi-01`
- `Virtualization Host`
- `VM 12 · DS 3 · vSW 2`

#### 4. Better action design
Important actions such as:
- add cable
- open internals
- suggest layout
must feel intentional and context-aware.

Avoid generic utility buttons that all look the same.

#### 5. Modern inspector layout
The inspector should feel like a structured property sheet, not an old admin form.

Prefer:
- section grouping
- tabbed detail views
- inline summaries
- compact editable rows
- expandable advanced settings

#### 6. Depth without clutter
Use:
- badges
- chips
- count pills
- inline status indicators
instead of adding more visible boxes and lines everywhere.

---

## Specific UI Recommendations for the Current Screen

### Library Panel
Current issue:
- category structure is understandable, but cards look uniform and somewhat legacy

Recommendations:
- add clearer category grouping with collapsible sections
- reduce repeated text on each row
- separate `label`, `type`, and `hint` more clearly
- make selected / draggable states more obvious

### Canvas
Current issue:
- canvas is clean, but objects are visually too similar
- node cards do not yet communicate hierarchy strongly enough

Recommendations:
- increase semantic distinction between host, network, and storage nodes
- use summary badges for richer glanceability
- make expand/drill-down affordance visible on nodes that support internals

### Inspector
Current issue:
- looks serviceable but somewhat old-fashioned
- input form blocks dominate over meaningful object understanding

Recommendations:
- switch to tabbed or segmented sections
- separate read-only summary from editable fields
- use compact metadata rows
- show virtualization internal summaries prominently
- include direct navigation entry to the internal topology

---

## Functional Requirements for Codex

Codex should propose a UI/UX implementation that satisfies the following:

1. Keep `Virtualization Host` as the only default virtualization node on the main canvas
2. Add summary badges for VM / Datastore / vSwitch counts
3. Redesign the inspector to support virtualization-specific tabs or grouped sections
4. Add an `Open Internal Topology` interaction
5. Implement the internal view using progressive disclosure:
   - summary groups
   - individual objects
   - expert topology mode
6. Maintain consistency with the existing dark theme while making it feel more modern
7. Avoid introducing a permanently cluttered topology

---

## Deliverables Requested from Codex

Please produce the following:

### 1. UI structure proposal
- main canvas behavior
- virtualization host node behavior
- inspector behavior
- internal view behavior

### 2. component breakdown
Suggested React component structure for:
- object library
- canvas node card
- inspector tabs
- virtualization internal canvas
- summary badges / pills

### 3. interaction specification
Define:
- click behavior
- double click behavior
- expand behavior
- internal view navigation behavior
- edit vs view mode behavior

### 4. visual refresh proposal
Suggest how to modernize the current screen without changing the core information architecture.

### 5. implementation notes
Provide practical implementation notes for a front-end engineer using React.

---

## Non-Goals

Do not:
- move all virtualization child objects onto the main canvas by default
- over-model internal virtualization networking in the default view
- make expert details the first thing users see
- create a fully separate product paradigm for virtualization only

---

## One-line Summary

The correct UX is:

**main canvas = physical / equipment topology**  
**inspector = virtualization summary and detail editing**  
**internal canvas = optional drill-down for VM / Datastore / vSwitch**

