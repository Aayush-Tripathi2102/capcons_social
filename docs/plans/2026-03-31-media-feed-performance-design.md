## Goal

Build a production-grade media feed architecture for the social timeline that improves speed, memory usage, and stability across large mixed-media posts. The new architecture should:

- keep the feed DOM bounded through virtualization
- share visibility tracking across media instead of per-card observers
- centralize playback and media-session behavior in reusable TypeScript classes
- use a single lightbox provider boundary for images and videos
- reduce JSX-level business logic in feed and media components
- preserve the current UI unless a behavioral optimization requires a safe internal change

## Scope

This plan covers:

- feed virtualization and DOM capping
- shared media visibility and playback infrastructure
- video, image, and audio migration to shared runtime code
- `NestedMedia` integration
- `CapconsPost` redundancy cleanup
- reducer-based UI state for video and image components

This plan does not cover:

- a full server-side feed architecture rewrite
- custom streaming infrastructure such as MSE
- CSS redesigns or intentional visual changes

## Current Findings

### Feed

- `components/feed/components/InfiniteScroll.tsx` already depends on `@tanstack/react-virtual`, but `app/social/page.tsx` still uses the non-virtual path.
- `renderItem={(post) => <CapconsPost data={post} />}` creates a new render function every render in `app/social/page.tsx`.
- `InfiniteScroll` still owns multiple responsibilities: observer lifecycle, virtualizer lifecycle, and loading race prevention.

### Media

- `components/common/Videso/VideoComponent.tsx` owns local visibility and lightbox state.
- `components/common/Videso/components/VideoCell.tsx` still contains playback orchestration, visibility behavior, UI state, and DOM interaction in one large component.
- `components/common/Images/ImageComponent.tsx` creates its own `PhotoProvider` and image loading state.
- `components/posts/_components/AudioComponent.tsx` mixes waveform rendering, playback logic, resize observation, and UI state in one component.
- `components/posts/_components/NestedComponent.tsx` is the correct composition seam but currently routes to isolated media implementations instead of shared infrastructure.

### Feed Post Composition

- `components/feed/CapconsPost.tsx` resolves some post config cleanly, but `PostBody` still mixes rendering, sensitive-media state, comment toggling, and media-specific behavior.
- Post section resolution and engagement behavior can be pushed further into pure TypeScript helpers.

## External Guidance

- TanStack Virtual is a good fit because it is headless and lets us preserve your current feed layout while windowing the DOM.
- `react-intersection-observer` is preferable to a custom low-level observer registry because it reuses `IntersectionObserver` instances where possible and provides a callback mode that avoids re-renders.
- `react-photo-view` already supports a single `PhotoProvider` wrapping many `PhotoView`s, which fits the shared preview boundary goal.
- React reducers are a better fit once related state transitions are spread across many handlers.
- `preload="metadata"` still fetches media metadata, so it should not be the default for inactive feed video.

## Architecture

### 1. Feed Virtualization

Use the existing `@tanstack/react-virtual` dependency as the default path for the social feed.

Target behavior:

- only visible posts plus overscan stay mounted
- feed DOM stays bounded instead of growing with pagination
- offscreen posts are unmounted and reconstructed when scrolled back into range
- virtualization remains compatible with mixed post heights

Key decisions:

- make the virtualized path the default in `app/social/page.tsx`
- keep post-height measurement in the virtualizer via `measureElement`
- add an explicit `maxRenderedItems` option to `InfiniteScroll` to cap non-virtual fallback rendering if needed
- stabilize `renderItem` and `onLoadMore` references from the page level

### 2. Shared Media Visibility Layer

Create one shared visibility abstraction used by video, image, and audio components.

Target behavior:

- components ask for visibility state through a shared hook
- the underlying observer instance is reused by option signature, not recreated per media component
- visibility callbacks can operate without forcing React state updates when not needed

Implementation strategy:

- wrap `useOnInView` from `react-intersection-observer` inside `components/media/hooks/useMediaVisibility.ts`
- expose a small `MediaVisibilityState` contract such as `ACTIVE`, `ADJACENT`, and `INACTIVE`
- keep visibility policy logic in TypeScript helpers so media components stay thin

### 3. Global Playback Manager

Introduce a class-based runtime for all active media playback.

Target behavior:

- only one active audio or video media element can own playback at a time
- media elements can register/unregister with the manager
- playhead time persists by media key
- inactive media can release heavy resources

Planned classes:

- `components/media/core/PlaybackManager.ts`
- `components/media/core/MediaSessionStore.ts`
- `components/media/core/MediaRegistry.ts`
- `components/media/core/types.ts`

Responsibilities:

- `PlaybackManager`
  coordinates exclusive playback across video and audio
- `MediaSessionStore`
  stores playhead time, mute state, and derived session metadata by media id
- `MediaRegistry`
  tracks currently mounted media handles and their visibility state

### 4. Shared Lightbox Boundary

Move `PhotoProvider` out of leaf media components and place it at a stable shared boundary.

Target behavior:

- a single provider wraps all feed media that can open previews
- image and video preview items register `PhotoView` instances without duplicating provider state
- provider value remains stable so feed rerenders do not cause broad preview rerenders

Likely placement:

- a new `MediaPreviewProvider.tsx`
- mounted once near the feed body or inside a media boundary used by `NestedMedia`

### 5. Reducer-Based UI State

Replace local `useState` clusters with reducers where the state transitions are coupled.

Target components:

- `components/common/Videso/VideoComponent.tsx`
- `components/common/Images/ImageComponent.tsx`

Planned files:

- `components/media/state/videoComponentReducer.ts`
- `components/media/state/imageComponentReducer.ts`
- `components/media/state/types.ts`

Reducer scope:

- lightbox visibility
- active index
- loading/error state maps
- local interaction state that remains UI-specific

Business rules that are not JSX-related should live in pure `.ts` files, not reducer files embedded inside components.

### 6. Feed Post DRY Cleanup

Extract post resolution logic out of JSX.

Planned files:

- `components/feed/utils/resolvePostConfig.ts`
- `components/feed/utils/resolvePostSections.ts`
- `components/feed/utils/resolveEngagementConfig.ts`
- `components/feed/utils/resolveMediaRenderPlan.ts`

Target behavior:

- `CapconsPost` becomes a thin composition shell
- `PostBody` becomes mostly declarative rendering
- comment toggle logic, section visibility defaults, and media decisions are easier to test in isolation

## File Plan

### New shared media layer

- `components/media/core/PlaybackManager.ts`
- `components/media/core/MediaRegistry.ts`
- `components/media/core/MediaSessionStore.ts`
- `components/media/core/types.ts`
- `components/media/hooks/useMediaVisibility.ts`
- `components/media/hooks/useMediaPlayback.ts`
- `components/media/hooks/useMediaPreview.ts`
- `components/media/lightbox/MediaPreviewProvider.tsx`
- `components/media/lightbox/MediaPreviewItem.tsx`
- `components/media/state/videoComponentReducer.ts`
- `components/media/state/imageComponentReducer.ts`
- `components/media/state/types.ts`
- `components/media/utils/getMediaVisibilityState.ts`
- `components/media/utils/getMediaReleasePolicy.ts`

### Existing files to refactor

- `app/social/page.tsx`
- `components/feed/components/InfiniteScroll.tsx`
- `components/feed/CapconsPost.tsx`
- `components/feed/components/PostBody.tsx`
- `components/common/Videso/VideoComponent.tsx`
- `components/common/Videso/components/VideoCell.tsx`
- `components/common/Videso/components/LightBoxVideo.tsx`
- `components/common/Images/ImageComponent.tsx`
- `components/posts/_components/AudioComponent.tsx`
- `components/posts/_components/NestedComponent.tsx`

## Phased Implementation Checklist

### Phase 1. Virtualize the feed

Goals:

- make virtualization the default feed path
- stop unbounded DOM growth
- stabilize item rendering and load-more behavior

Tasks:

- refactor `components/feed/components/InfiniteScroll.tsx`
- move `internalLoading` race-sensitive logic to refs where synchronous guards are required
- capture `onLoadMore` in a ref so observer/scroll handlers do not recreate unnecessarily
- add `maxRenderedItems` fallback support for non-virtual mode
- switch `app/social/page.tsx` to the virtualized path
- memoize `renderItem` with `useCallback`
- memoize the post renderer item shell if needed

Acceptance criteria:

- feed DOM count remains bounded while scrolling through many pages
- scrolling back restores posts correctly
- `fetchNextPage` cannot double-fire from stale closure races

### Phase 2. Introduce the shared media runtime

Goals:

- centralize playback/session logic
- unify visibility handling

Tasks:

- add shared media core classes
- add `useMediaVisibility`
- add `useMediaPlayback`
- define media ids and registration contracts
- add unit-testable policies for activation, adjacency, and release

Acceptance criteria:

- video and audio share one playback owner
- playhead restore works after unmount/remount
- visibility behavior is testable without JSX rendering

### Phase 3. Migrate video

Goals:

- make `VideoComponent` and `VideoCell` thinner
- move business logic out of JSX

Tasks:

- add `videoComponentReducer.ts`
- move lightbox and active-index UI state to reducer
- use `useMediaVisibility` instead of local observer creation
- use `PlaybackManager` for play/pause arbitration
- release inactive video resources according to policy
- keep grid cells thumbnail-only

Acceptance criteria:

- only active video mounts heavy playback state
- video time restore still works
- lightbox behavior remains unchanged

### Phase 4. Migrate image and shared preview provider

Goals:

- remove duplicated providers
- unify preview behavior

Tasks:

- add `MediaPreviewProvider`
- move one `PhotoProvider` to the shared boundary
- add `imageComponentReducer.ts`
- convert both image component variants to shared preview items
- preserve current grid and single-image layouts

Acceptance criteria:

- only one `PhotoProvider` exists for feed media previews
- image loading state remains correct
- opening previews does not rerender the whole feed subtree unnecessarily

### Phase 5. Migrate audio

Goals:

- share playback control with video
- split waveform/UI logic from playback logic

Tasks:

- adapt `AudioComponent` to shared playback hooks
- extract waveform calculation helpers to pure TS utilities
- keep visual component focused on rendering and pointer interaction
- register audio with the global playback manager

Acceptance criteria:

- starting audio pauses active video and vice versa
- waveform rendering remains visually unchanged
- resizing and playback updates do not cause unnecessary top-level rerenders

### Phase 6. Refactor NestedMedia and CapconsPost

Goals:

- centralize media composition
- reduce post rendering redundancy

Tasks:

- add shared media boundary around `NestedMedia`
- route image/video/audio through shared hooks and preview infrastructure
- extract post config resolvers into feed utilities
- make `CapconsPost` and `PostBody` thinner and more declarative

Acceptance criteria:

- media composition lives behind one boundary
- post configuration logic is testable in pure TS files
- JSX files mostly describe layout, not business rules

### Phase 7. Validation and profiling

Goals:

- confirm the architecture improves memory, speed, and stability

Tasks:

- run targeted lint and react-doctor checks
- profile feed scroll with Chrome Performance
- compare memory usage before and after long-scroll sessions
- verify lightbox, playback, and comment behavior
- run manual tests for mixed posts: videos, audios, links, text, docs, and reposts

Acceptance criteria:

- long-scroll memory growth is substantially flatter
- only bounded feed items stay mounted
- active media behavior is exclusive and stable

## Risks and Mitigations

### Virtualization + dynamic heights

Risk:

- mixed post heights can cause measurement jitter

Mitigation:

- keep `measureElement`
- use stable overscan
- reserve media/layout space where possible

### Shared preview provider rerenders

Risk:

- changing provider values can rerender all consumers

Mitigation:

- keep provider props stable
- do not store volatile feed item state inside preview context

### Media teardown regressions

Risk:

- aggressive release policy can break seamless resume

Mitigation:

- store playhead and mute state in `MediaSessionStore`
- define explicit release rules for `ACTIVE`, `ADJACENT`, and `INACTIVE`

## Testing Strategy

### Unit tests

- visibility-state helpers
- playback manager arbitration
- post config resolvers
- reducer transitions

### Integration tests

- feed virtualizer rendering window
- media resume after unmount/remount
- shared lightbox/provider behavior

### Manual profiling

- 100+ post scroll test
- repeated open/close preview test
- switch rapidly between audio and video playback
- verify no multi-play race

## Success Metrics

- feed DOM remains bounded during infinite scroll
- active media count remains bounded
- only one audio/video item plays at a time
- offscreen media resources are released according to policy
- fewer feed-wide rerenders from media/lightbox state changes

## External References

- web.dev on virtualizing long lists in React:
  https://web.dev/articles/virtualize-long-lists-react-window
- TanStack Virtual introduction:
  https://tanstack.com/virtual/latest/docs/introduction
- React on extracting state logic into reducers:
  https://react.dev/learn/extracting-state-logic-into-a-reducer
- React `createContext` reference:
  https://react.dev/reference/react/createContext
- React `useCallback` reference:
  https://react.dev/reference/react/useCallback
- MDN Intersection Observer API:
  https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API
- MDN `HTMLMediaElement.preload`:
  https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/preload
- `react-intersection-observer` README:
  https://github.com/thebuilder/react-intersection-observer
- `react-photo-view` repository:
  https://github.com/MinJieLiu/react-photo-view
- Meta engineering note on video load performance impact:
  https://engineering.fb.com/2023/02/21/video-engineering/av1-codec-facebook-instagram-reels/
