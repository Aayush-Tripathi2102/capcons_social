## Goal

Refactor the shared Videso video components so visibility-driven loading is centralized in `utils.ts`, multi-video grids remain thumbnail-only, and inline single-video sizing no longer depends on metadata-derived dimensions.

## Decisions

- `VideoComponent` will use `VideoPostVisibilityState` from `components/common/Videso/utils.ts` as the source of truth for inline video loading behavior.
- Multi-video grids will continue to render only thumbnails, so grid cells never mount a `<video>` element.
- Single inline videos will use the shared visibility config to decide whether the video should receive a `src` and which `preload` mode to use.
- `VideoCell` will stop resizing the frame based on metadata width and height. Layout will be driven by the rendered video element with the existing max width and max height caps.
- `VideoCell` will keep the viewport observer and autoplay synchronization, but remove effect-only reset logic where event handlers or memoized values can preserve the same behavior.

## Validation

- Single inline videos still autoplay only when active and pause when hidden or forced.
- Timestamp restore between inline playback and lightbox remains intact.
- Multi-video grids remain thumbnail-only and do not eagerly load video bytes.
