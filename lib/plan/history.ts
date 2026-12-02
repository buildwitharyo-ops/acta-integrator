import type { RoomDocument } from "./model";

export type RoomHistory = {
  past: RoomDocument[];
  present: RoomDocument;
  future: RoomDocument[];
};
export type RoomAction =
  | { type: "edit" | "load"; document: RoomDocument }
  | { type: "undo" | "redo" };
export const initialHistory = (present: RoomDocument): RoomHistory => ({
  past: [],
  present,
  future: [],
});

export function roomHistory(
  state: RoomHistory,
  action: RoomAction,
): RoomHistory {
  switch (action.type) {
    case "load":
      return initialHistory(action.document);
    case "edit":
      if (JSON.stringify(action.document) === JSON.stringify(state.present))
        return state;
      return {
        past: [...state.past.slice(-39), state.present],
        present: action.document,
        future: [],
      };
    case "undo": {
      const previous = state.past.at(-1);
      return previous
        ? {
            past: state.past.slice(0, -1),
            present: previous,
            future: [state.present, ...state.future],
          }
        : state;
    }
    case "redo": {
      const next = state.future[0];
      return next
        ? {
            past: [...state.past, state.present],
            present: next,
            future: state.future.slice(1),
          }
        : state;
    }
  }
}
