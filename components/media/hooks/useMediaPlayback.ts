"use client";

import {
  type SyntheticEvent,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { playbackManager } from "../core/PlaybackManager";
import { MediaVisibilityState, type MediaKind } from "../core/types";

interface UseMediaPlaybackOptions {
  kind: Exclude<MediaKind, "image">;
  mediaId: string;
  autoPlay?: boolean;
  defaultMuted?: boolean;
  forcePause?: boolean;
  // onRelease?: (element: TElement) => void;
  visibilityState?: MediaVisibilityState;
}

export function useMediaPlayback<TElement extends HTMLMediaElement>({
  kind,
  mediaId,
  autoPlay = false,
  defaultMuted = kind === "video",
  forcePause = false,
  // onRelease,
  visibilityState = MediaVisibilityState.INACTIVE,
}: UseMediaPlaybackOptions) {
  const elementRef = useRef<TElement | null>(null);
  const manualPauseRef = useRef(false);
  const reactId = useId();
  const instanceId = useMemo(
    () => `${kind}:${reactId.replace(/:/g, "")}`,
    [kind, reactId],
  );

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(defaultMuted);

  const mediaRef = useCallback(
    (node: TElement | null) => {
      if (elementRef.current && elementRef.current !== node) {
        playbackManager.unregister(instanceId);
      }

      elementRef.current = node;

      if (!node) {
        return;
      }

      playbackManager.register({
        instanceId,
        mediaId,
        kind,
        element: node,
        // release: onRelease ? () => onRelease(node) : undefined,
      });

      const session = playbackManager.getSession(mediaId);
      node.muted = session.muted;
      node.volume = session.volume;
      setMuted(node.muted);
    },
    [instanceId, kind, mediaId],
  );

  const syncSession = useCallback(() => {
    const element = elementRef.current;
    if (!element) return;

    playbackManager.syncElementState(mediaId, element);
    setMuted(element.muted);
  }, [mediaId]);

  const requestPlay = useCallback(async () => {
    manualPauseRef.current = false;
    const didPlay = await playbackManager.requestPlay(instanceId);

    if (elementRef.current) {
      setMuted(elementRef.current.muted);
    }

    return didPlay;
  }, [instanceId]);

  const pause = useCallback(
    (manual = true) => {
      if (manual && autoPlay) {
        manualPauseRef.current = true;
      }

      playbackManager.pause(instanceId);
    },
    [autoPlay, instanceId],
  );

  const togglePlayback = useCallback(async () => {
    const element = elementRef.current;
    if (!element) return;

    if (element.paused) {
      await requestPlay();
      return;
    }

    pause(true);
  }, [pause, requestPlay]);

  const toggleMute = useCallback(() => {
    const element = elementRef.current;
    if (!element) return;

    element.muted = !element.muted;
    playbackManager.setGlobalMuted(element.muted);
    syncSession();
  }, [syncSession]);

  useEffect(() => {
    manualPauseRef.current = false;
  }, [mediaId]);

  useEffect(() => {
    playbackManager.handleVisibilityChange(instanceId, visibilityState);

    if (forcePause || visibilityState !== MediaVisibilityState.ACTIVE) {
      playbackManager.pause(instanceId);
      return;
    }

    if (autoPlay && !manualPauseRef.current) {
      void requestPlay();
    }
  }, [autoPlay, forcePause, instanceId, requestPlay, visibilityState]);

  useEffect(() => {
    return () => {
      playbackManager.unregister(instanceId);
    };
  }, [instanceId]);

  const handleLoadedMetadata = useCallback(
    (event: SyntheticEvent<TElement>) => {
      playbackManager.restoreSession(mediaId, event.currentTarget);
      setMuted(event.currentTarget.muted);

      if (
        autoPlay &&
        visibilityState === MediaVisibilityState.ACTIVE &&
        !manualPauseRef.current &&
        event.currentTarget.paused
      ) {
        void requestPlay();
      }
    },
    [autoPlay, mediaId, requestPlay, visibilityState],
  );

  const handleTimeUpdate = useCallback(
    (event: SyntheticEvent<TElement>) => {
      playbackManager.syncElementState(mediaId, event.currentTarget);
    },
    [mediaId],
  );

  const handlePlay = useCallback(
    (event: SyntheticEvent<TElement>) => {
      playbackManager.handleNativePlay(instanceId);
      playbackManager.syncElementState(mediaId, event.currentTarget);
      setPlaying(true);
      setMuted(event.currentTarget.muted);
    },
    [instanceId, mediaId],
  );

  const handlePause = useCallback(
    (event: SyntheticEvent<TElement>) => {
      playbackManager.handleNativePause(instanceId);
      playbackManager.syncElementState(mediaId, event.currentTarget);
      setPlaying(false);
      setMuted(event.currentTarget.muted);
    },
    [instanceId, mediaId],
  );

  const handleVolumeChange = useCallback(
    (event: SyntheticEvent<TElement>) => {
      playbackManager.syncElementState(mediaId, event.currentTarget);
      setMuted(event.currentTarget.muted);
    },
    [mediaId],
  );

  return {
    elementRef,
    mediaRef,
    playing,
    muted,
    requestPlay,
    pause,
    togglePlayback,
    toggleMute,
    syncSession,
    handleLoadedMetadata,
    handleTimeUpdate,
    handlePlay,
    handlePause,
    handleVolumeChange,
  };
}
