import { useSyncExternalStore } from "react";
import type { DigitalTwinEntity, ProjectProfile, RelationshipType } from "@infra/domain";

export type CanvasLayer = "physical" | "virtual" | "backup";

export interface CanvasPoint {
  x: number;
  y: number;
}

export interface CanvasNode extends DigitalTwinEntity {
  position: CanvasPoint;
}

export interface CanvasEdge {
  id: string;
  from: string;
  to: string;
  type: RelationshipType;
}

export interface CanvasDocument {
  id: string;
  nodes: CanvasNode[];
  edges: CanvasEdge[];
  projectProfile: ProjectProfile;
  activeLayers: CanvasLayer[];
  selectedEntityId: string | null;
}

export interface CanvasStoreState extends CanvasDocument {
  resetCanvas: () => void;
  setCanvas: (document: Partial<CanvasDocument>) => void;
  addNode: (node: CanvasNode) => void;
  moveNode: (nodeId: string, position: CanvasPoint) => void;
  updateNode: (nodeId: string, patch: Partial<CanvasNode>) => void;
  removeNode: (nodeId: string) => void;
  addEdge: (edge: CanvasEdge) => void;
  selectEntity: (entityId: string | null) => void;
  setProjectProfile: (profile: ProjectProfile) => void;
  updateProjectProfile: (patch: Partial<ProjectProfile>) => void;
  setActiveLayers: (layers: CanvasLayer[]) => void;
  toggleLayer: (layer: CanvasLayer) => void;
  replaceDocument: (document: CanvasDocument) => void;
  snapshot: () => CanvasDocument;
}

const defaultProjectProfile: ProjectProfile = {
  environmentType: "production",
  availability: "high",
  drRequirement: "required",
  backupExpectation: "hourly",
  costSensitivity: "balanced"
};

const defaultLayers: CanvasLayer[] = ["physical", "virtual", "backup"];

const defaultDocument: CanvasDocument = {
  id: "default-canvas",
  nodes: [],
  edges: [],
  projectProfile: defaultProjectProfile,
  activeLayers: defaultLayers,
  selectedEntityId: null
};

const listeners = new Set<() => void>();

function cloneNode(node: CanvasNode): CanvasNode {
  return {
    ...node,
    position: { ...node.position },
    attributes: { ...node.attributes }
  };
}

function cloneEdge(edge: CanvasEdge): CanvasEdge {
  return { ...edge };
}

function normalizeDocument(document: Partial<CanvasDocument> = {}): CanvasDocument {
  return {
    id: document.id ?? defaultDocument.id,
    nodes: document.nodes ? document.nodes.map(cloneNode) : [],
    edges: document.edges ? document.edges.map(cloneEdge) : [],
    projectProfile: document.projectProfile ? { ...document.projectProfile } : { ...defaultProjectProfile },
    activeLayers: document.activeLayers ? [...document.activeLayers] : [...defaultLayers],
    selectedEntityId: document.selectedEntityId ?? null
  };
}

function cloneDocument(document: CanvasDocument): CanvasDocument {
  return {
    id: document.id,
    nodes: document.nodes.map(cloneNode),
    edges: document.edges.map(cloneEdge),
    projectProfile: { ...document.projectProfile },
    activeLayers: [...document.activeLayers],
    selectedEntityId: document.selectedEntityId
  };
}

const identity = <T,>(value: T) => value;

function emit() {
  for (const listener of listeners) {
    listener();
  }
}

function createState(document: Partial<CanvasDocument> = defaultDocument): CanvasStoreState {
  const normalizedDocument = normalizeDocument(document);

  return {
    ...normalizedDocument,
    resetCanvas() {
      state = createState(defaultDocument);
      emit();
    },
    setCanvas(nextDocument) {
      state = createState(nextDocument);
      emit();
    },
    addNode(node) {
      state = createState({
        ...state.snapshot(),
        nodes: [...state.nodes, cloneNode(node)]
      });
      emit();
    },
    moveNode(nodeId, position) {
      state = createState({
        ...state.snapshot(),
        nodes: state.nodes.map((node) =>
          node.id === nodeId
            ? {
                ...node,
                position: { ...position }
              }
            : node
        )
      });
      emit();
    },
    updateNode(nodeId, patch) {
      state = createState({
        ...state.snapshot(),
        nodes: state.nodes.map((node) =>
          node.id === nodeId
            ? {
                ...node,
                ...patch,
                position: patch.position ? { ...patch.position } : { ...node.position },
                attributes: patch.attributes
                  ? { ...node.attributes, ...patch.attributes }
                  : { ...node.attributes }
              }
            : node
        )
      });
      emit();
    },
    removeNode(nodeId) {
      state = createState({
        ...state.snapshot(),
        nodes: state.nodes.filter((node) => node.id !== nodeId),
        edges: state.edges.filter((edge) => edge.from !== nodeId && edge.to !== nodeId),
        selectedEntityId: state.selectedEntityId === nodeId ? null : state.selectedEntityId
      });
      emit();
    },
    addEdge(edge) {
      state = createState({
        ...state.snapshot(),
        edges: [...state.edges, cloneEdge(edge)]
      });
      emit();
    },
    selectEntity(entityId) {
      state = createState({
        ...state.snapshot(),
        selectedEntityId: entityId
      });
      emit();
    },
    setProjectProfile(profile) {
      state = createState({
        ...state.snapshot(),
        projectProfile: { ...profile }
      });
      emit();
    },
    updateProjectProfile(patch) {
      state = createState({
        ...state.snapshot(),
        projectProfile: { ...state.projectProfile, ...patch }
      });
      emit();
    },
    setActiveLayers(layers) {
      state = createState({
        ...state.snapshot(),
        activeLayers: [...layers]
      });
      emit();
    },
    toggleLayer(layer) {
      const activeLayers = state.activeLayers.includes(layer)
        ? state.activeLayers.filter((value) => value !== layer)
        : [...state.activeLayers, layer];
      state = createState({
        ...state.snapshot(),
        activeLayers
      });
      emit();
    },
    replaceDocument(nextDocument) {
      state = createState(nextDocument);
      emit();
    },
    snapshot() {
      return cloneDocument({
        id: state.id,
        nodes: state.nodes,
        edges: state.edges,
        projectProfile: state.projectProfile,
        activeLayers: state.activeLayers,
        selectedEntityId: state.selectedEntityId
      });
    }
  };
}

let state = createState(defaultDocument);

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setState(
  update:
    | Partial<CanvasDocument>
    | ((current: CanvasDocument) => Partial<CanvasDocument>),
  replace = false
) {
  const patch = typeof update === "function" ? update(state.snapshot()) : update;
  const nextDocument = replace ? (patch as Partial<CanvasDocument>) : { ...state.snapshot(), ...patch };
  state = createState(nextDocument);
  emit();
}

export interface CanvasStoreHook {
  <T>(selector?: (state: CanvasStoreState) => T): T;
  getState: () => CanvasStoreState;
  setState: typeof setState;
  subscribe: typeof subscribe;
}

export const useCanvasStore = Object.assign(
  function useCanvasStore<T>(selector: (state: CanvasStoreState) => T = identity as (state: CanvasStoreState) => T) {
    return useSyncExternalStore(subscribe, () => selector(state), () => selector(state));
  },
  {
    getState: () => state,
    setState,
    subscribe
  }
) as CanvasStoreHook;

export function createCanvasDocument(document?: Partial<CanvasDocument>): CanvasDocument {
  return cloneDocument(normalizeDocument(document));
}
