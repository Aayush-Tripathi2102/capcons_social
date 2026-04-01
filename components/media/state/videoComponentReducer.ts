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
      if (state.activeIndex === action.payload) {
        return state;
      }
      return {
        ...state,
        activeIndex: action.payload,
      };
    case "setAutoPlayActive":
      if (state.autoPlayActive === action.payload) {
        return state;
      }
      return {
        ...state,
        autoPlayActive: action.payload,
      };
    case "setLightboxVisible":
      if (state.lightboxVisible === action.payload) {
        return state;
      }
      return {
        ...state,
        lightboxVisible: action.payload,
      };
    default:
      return state;
  }
}
