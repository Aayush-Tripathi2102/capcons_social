export interface VideoComponentState {
  activeIndex: number;
  autoPlayActive: boolean;
  lightboxVisible: boolean;
}

export type VideoComponentAction =
  | { type: "setActiveIndex"; payload: number }
  | { type: "setAutoPlayActive"; payload: boolean }
  | { type: "setLightboxVisible"; payload: boolean };

export const initialVideoComponentState: VideoComponentState = {
  activeIndex: 0,
  autoPlayActive: false,
  lightboxVisible: false,
};

export function videoComponentReducer(
  state: VideoComponentState,
  action: VideoComponentAction,
): VideoComponentState {
  switch (action.type) {
    case "setActiveIndex":
      return {
        ...state,
        activeIndex: action.payload,
      };
    case "setAutoPlayActive":
      return {
        ...state,
        autoPlayActive: action.payload,
      };
    case "setLightboxVisible":
      return {
        ...state,
        lightboxVisible: action.payload,
      };
    default:
      return state;
  }
}
