
export const SINGLE_VIDEO_MAX_WIDTH = 720;
export const SINGLE_VIDEO_MAX_HEIGHT = 512;
export const EMPTY_STYLE: React.CSSProperties = {};

export const MOBILE_BREAKPOINT = 768;
export const MOBILE_CENTER_TOLERANCE = 250;
export const DESKTOP_CENTER_TOLERANCE = 180;
export const MOBILE_HEIGHT_TOLERANCE_FACTOR = 0.6;
export const DESKTOP_HEIGHT_TOLERANCE_FACTOR = 0.35;


export enum VideoPostVisibilityState {
    ACTIVE="active",
    INACTIVE="inactive",
    ADJACENT="adjacent",
}

export const VideoPostConfig:Record<VideoPostVisibilityState, {preload:string,src:boolean}> = {
    [VideoPostVisibilityState.ACTIVE]:{
        preload:'none',
        src:true
    },
    [VideoPostVisibilityState.INACTIVE]:{
        preload:'none',
        src:false
    },
    [VideoPostVisibilityState.ADJACENT]:{
        preload:'metadata',
        src:true
    },
}

export const getVideoVisiblityConfig = (state:VideoPostVisibilityState)=>{
    return VideoPostConfig[state];
}

