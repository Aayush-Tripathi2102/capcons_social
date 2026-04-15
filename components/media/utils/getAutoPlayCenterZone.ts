export const AUTO_PLAY_CENTER_ZONE_BREAKPOINT = 768;
export const AUTO_PLAY_CENTER_ZONE_MOBILE_HEIGHT = 220;
export const AUTO_PLAY_CENTER_ZONE_DESKTOP_HEIGHT = 160;

let autoPlayCenterZoneHeightOverride: number | undefined;

export interface AutoPlayCenterZone {
  center: number;
  top: number;
  bottom: number;
  height: number;
}

export function setAutoPlayCenterZoneHeightOverride(height?: number) {
  autoPlayCenterZoneHeightOverride =
    typeof height === "number" && Number.isFinite(height) && height > 0
      ? height
      : undefined;
}

export function getAutoPlayCenterZoneHeight(viewportWidth: number) {
  if (autoPlayCenterZoneHeightOverride !== undefined) {
    return autoPlayCenterZoneHeightOverride;
  }

  return viewportWidth < AUTO_PLAY_CENTER_ZONE_BREAKPOINT
    ? AUTO_PLAY_CENTER_ZONE_MOBILE_HEIGHT
    : AUTO_PLAY_CENTER_ZONE_DESKTOP_HEIGHT;
}

export function getAutoPlayCenterZone(
  viewportHeight: number,
  viewportWidth: number,
): AutoPlayCenterZone {
  const height = Math.min(
    viewportHeight,
    getAutoPlayCenterZoneHeight(viewportWidth),
  );
  const center = viewportHeight / 2;
  const halfHeight = height / 2;

  return {
    center,
    top: Math.max(0, center - halfHeight),
    bottom: Math.min(viewportHeight, center + halfHeight),
    height,
  };
}
