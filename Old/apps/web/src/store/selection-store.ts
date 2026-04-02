import { useCanvasStore } from "./canvas-store";

export interface SelectionSnapshot {
  selectedEntityId: string | null;
  selectEntity: (entityId: string | null) => void;
  clearSelection: () => void;
}

const identity = <T,>(value: T) => value;

export function useSelectionStore<T>(selector: (state: SelectionSnapshot) => T = identity as (state: SelectionSnapshot) => T) {
  return useCanvasStore((state) =>
    selector({
      selectedEntityId: state.selectedEntityId,
      selectEntity: state.selectEntity,
      clearSelection: () => state.selectEntity(null)
    })
  );
}

export function clearSelection() {
  useCanvasStore.getState().selectEntity(null);
}
