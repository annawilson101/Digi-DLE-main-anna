import { create } from "zustand";

/* Interface and type from Component to call*/
import type {
  CanvasComponent,
  ComponentType,
  Position,
} from "../types/component";

interface EditorStore {
  components: CanvasComponent[];

  selectedComponentId?: string;

  /* Added position to account for user's mouse movements */
  addComponent: (
    type: ComponentType,
    position: Position
  ) => void;

  selectComponent: (
    id: string
  ) => void;
}

export const useEditorStore =
  create<EditorStore>((set) => ({

    /* empty array to hold components that will be added to our canvas */
    components: [],

    /* no component has been selected yet -> undefined, changes once the user interacts */
    selectedComponentId: undefined,

    addComponent: (type: ComponentType, position: Position) =>
      set((state) => ({
        components: [
          ...state.components,
          {
            /* Give each component a unique identifier */
            id: crypto.randomUUID(),
            type,
            properties: {},
            position,
          },
        ],
      })),

    selectComponent: (id: string) =>
      set({
        selectedComponentId: id,
      }),

      /*moveComponent: (type: ComponentType, position: Position) =>
        set((state)) */
  })
      );