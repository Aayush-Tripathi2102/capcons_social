import { MediaLoadStatus } from "./types";

export interface ImageComponentState {
  statuses: Record<number, MediaLoadStatus>;
}

export type ImageComponentAction =
  | { type: "initialize"; payload: number }
  | { type: "setStatus"; payload: { index: number; status: MediaLoadStatus } };

export function createInitialImageComponentState(
  count: number,
): ImageComponentState {
  const statuses: Record<number, MediaLoadStatus> = {};

  for (let index = 0; index < count; index += 1) {
    statuses[index] = "loading";
  }

  return { statuses };
}

export function imageComponentReducer(
  state: ImageComponentState,
  action: ImageComponentAction,
): ImageComponentState {
  switch (action.type) {
    case "initialize":
      return createInitialImageComponentState(action.payload);
    case "setStatus":
      return {
        statuses: {
          ...state.statuses,
          [action.payload.index]: action.payload.status,
        },
      };
    default:
      return state;
  }
}
