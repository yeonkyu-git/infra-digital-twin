# Infra Digital Twin Platform Design

## Summary

This document defines the first design for an infrastructure digital twin platform intended for infra architects who handle design, build, migration, and stabilization work. The product starts as a design-first platform and expands toward operations, risk analysis, and controlled action execution.

The first target domain is:

- HPE SimpliVity HCI
- Physical servers
- Physical and virtual networking
- VMware platform
- SimpliVity-native storage
- Backup policy design

The intended product experience is not a static diagram tool. It is a canvas-based topology dashboard where every visual object is also a real modeled entity with relationships, attributes, and future runtime state.

## Product Goal

Build a dashboard that allows users to:

- design infrastructure through a large canvas with drag-and-drop interactions
- organize architecture by logical zones
- model both physical and logical topology in the same environment
- express VMware and SimpliVity structure starting from physical servers
- design backup schedule, retention, and recovery points
- receive AI assistance during design and AI review after design

The long-term direction is a Palantir Ontology-like infrastructure platform where topology, policy, risk, and action can all sit on the same underlying model.

## Design Principles

1. Diagram and model must be the same thing.
Every object placed on the canvas must map to a structured entity. The system must never degrade into a visual-only tool.

2. Physical and logical views must coexist.
The platform must represent both physical topology and logical or virtual topology, and users must be able to traverse the mapping between them.

3. Platform-first, not application-first.
The first release should treat platform domains such as clusters, management zones, production zones, backup zones, and HCI platforms as the main organizing units.

4. Design-first, operations-ready.
The first release focuses on architecture design, but the model must be able to support future runtime sync, operations, and controlled task execution.

5. AI must be context-aware.
Risk judgment cannot rely only on static rules because each project has different goals, constraints, and acceptable tradeoffs.

## Primary User

Primary user:

- Infrastructure architect

Typical responsibilities:

- target architecture design
- build planning
- migration planning
- stabilization review
- platform risk analysis

## MVP Scope

### Included in MVP

- canvas-based architecture dashboard
- logical zone modeling
- physical server placement
- ESXi-based virtualization expansion from a physical server
- VMware cluster design
- datastore design tied to SimpliVity storage
- physical network topology
- virtual network topology
- VM placement design
- backup policy design including schedule, retention, and recovery points
- AI copilot for design guidance
- AI reviewer for design risk interpretation

### Excluded from MVP

- external SAN storage
- external NAS storage
- SAN fabric topology
- live runtime synchronization with real systems
- direct infrastructure changes from the canvas
- full service or application topology above the platform layer

These excluded items remain valid next-phase expansion targets.

## UX Model

### Main Screen

The first screen is a topology dashboard centered on platform architecture rather than hardware inventory tables.

The canvas should behave like a large hardware diagram board where the user can:

- define logical zones
- place infrastructure objects inside zones
- connect objects with topology links
- inspect relationships and properties from a side panel
- view AI suggestions and design risks without leaving the canvas

### Zone Model

Zone boundaries are based on logical purpose, not physical room layout.

Examples:

- Management
- Production
- Backup
- DR
- Shared Infrastructure

### Layered Topology

The dashboard must support at least two simultaneous topology layers:

- physical layer
- logical or virtual layer

The user must be able to move from a VM to its port group, then to a virtual switch, then to host uplinks, then to physical NICs, then to switch ports.

### Layout Pattern

Recommended layout:

- center: topology canvas
- left: object palette and zone tools
- right: object properties, relationships, AI suggestions, and risk interpretation
- top: platform scope selector, layer toggles, and review controls

## Domain Model

### Core Entities

- Zone
- Platform
- PhysicalServer
- SimpliVityNode
- ESXiHost
- VMwareCluster
- Datastore
- PhysicalSwitch
- PhysicalPort
- VirtualSwitch
- PortGroup
- VM
- BackupPolicy
- RecoveryPoint

### Key Behavior

The starting object is the physical server.

If a physical server is assigned an ESXi role, the system should unlock virtualization design beneath that server, including:

- cluster membership
- datastore connectivity
- virtual switching
- port groups
- VM placement

If the user creates a cluster, the system should guide the next logical design steps, such as datastore assignment, network definition, backup application, and host placement.

## Relationship Model

Representative relationships:

- Zone contains Platform
- Platform contains PhysicalServer
- PhysicalServer hosts ESXiHost
- PhysicalServer may correspondTo SimpliVityNode
- ESXiHost belongsTo VMwareCluster
- VMwareCluster uses Datastore
- ESXiHost uses VirtualSwitch
- VirtualSwitch contains PortGroup
- VM attachesTo PortGroup
- ESXiHost connectsTo PhysicalPort
- PhysicalPort belongsTo PhysicalSwitch
- BackupPolicy protects VM
- BackupPolicy protects VMwareCluster
- BackupPolicy produces RecoveryPoint

This relationship graph is the basis for later impact analysis, risk review, and runtime comparison.

## Network Modeling

### Physical Network

Physical network must be modeled at port level.

Examples of required detail:

- server NIC to switch port mapping
- exact switch port number
- uplink redundancy
- trunk or access mode
- speed
- optional VLAN intent

### Virtual Network

Virtual network must also be modeled explicitly.

Examples:

- vSwitch or dvSwitch
- port groups
- VLAN association
- VM NIC attachment
- mapping to host uplinks

The platform must support traceability between virtual and physical network layers.

## Storage Modeling

### MVP Storage Scope

Storage in the first release is limited to SimpliVity-native internal storage represented through cluster and datastore relationships.

### Future Storage Scope

A later release should extend the model to:

- SAN
- NAS
- storage fabrics
- storage switches
- LUNs
- volumes
- file shares

## Backup Modeling

Backup is a first-class design object, not a decorative icon.

The MVP backup model must include:

- backup schedule
- retention policy
- recovery points
- optional replication or DR target relationship
- binding to protected VM or protected cluster

This allows backup to be reviewed as part of the platform design rather than as a separate operational afterthought.

## AI Role

### AI Design Copilot

The first AI-facing role should be a design copilot.

Examples:

- when a server is marked as ESXi, suggest cluster creation
- when a cluster is created, suggest datastore and network setup
- when a backup zone exists, suggest backup policy templates
- when the topology implies missing components, suggest the next likely design step

The copilot acts during design, not only after the design is complete.

### AI Risk Reviewer

The second AI-facing role is a post-design reviewer.

The AI should review:

- topology structure
- object properties
- project intent
- design constraints
- resilience expectations

The system should not rely on only hard-coded rules because each project can have different constraints and acceptable tradeoffs.

Examples of AI-generated interpretation:

- this looks like a single point of failure under a high-availability objective
- this may be acceptable under a budget-constrained design with no DR target
- backup schedule may not satisfy the expected recovery objective
- management and production boundaries appear weaker than intended

### Hybrid Risk Approach

The recommended architecture is hybrid:

- a small deterministic validation layer for obvious structural issues
- a context-aware AI review layer for project-specific interpretation

This preserves consistency while allowing nuanced judgment.

## MVP Workflow

1. User creates a canvas.
2. User defines logical zones.
3. User places physical servers and network components.
4. User marks selected servers as ESXi hosts.
5. User groups hosts into VMware clusters.
6. User assigns datastore, virtual networking, and VM placement.
7. User defines backup schedule, retention, and recovery behavior.
8. AI copilot suggests missing or recommended structure during design.
9. AI reviewer provides a contextual architecture review after design.

## Future Phases

### Phase 2

- external SAN and NAS modeling
- runtime data synchronization with real platforms
- design versus actual comparison
- richer impact analysis

### Phase 3

- operator workflows from topology objects
- approval-based change actions
- rollback-aware task execution
- stronger service-level and business-context mapping

## Recommended Technical Direction

The recommended product architecture is:

- canvas-first user experience
- ontology-backed domain model
- AI-assisted design and review

This avoids two failure modes:

- a diagram-only tool with weak operational value
- a CMDB-only system with weak design usability

The platform should be built as a canvas and topology application whose visual state is always backed by structured infrastructure entities and relationships.

## Open Questions

- how much project profile input is required before AI review begins
- whether the first release should support reusable architecture templates
- whether one canvas represents one platform or one full environment
- how deep VM-level design should go in MVP

## Conclusion

The proposed MVP is a platform-centered infrastructure digital twin design dashboard for SimpliVity and VMware environments. It combines a hardware-diagram-like canvas, logical zoning, physical and virtual topology, backup design, and AI-assisted architecture reasoning. This establishes a practical foundation for later expansion into runtime sync, operations, and automated action.
