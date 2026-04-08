import { mediaRegistry } from "./MediaRegistry";
import { mediaSessionStore } from "./MediaSessionStore";
import { MediaVisibilityState, RegisteredMediaHandle } from "./types";
import { getMediaReleasePolicy } from "../utils/getMediaReleasePolicy";

export class PlaybackManager {
  private activeInstanceId: string | null = null;
  private hasUserInteracted = false;
  private pendingUnmuteElements = new Set<string>();
  private playRequestVersion = 0;

  private shouldPreferAudiblePlayback() {
    return !mediaSessionStore.getGlobalMuted();
  }

  constructor() {
    if (typeof window !== "undefined") {
      const handleInteraction = () => {
        this.hasUserInteracted = true;
        
        if (this.shouldPreferAudiblePlayback() && this.pendingUnmuteElements.size > 0) {
          for (const instanceId of this.pendingUnmuteElements) {
            const entry = mediaRegistry.get(instanceId);
            if (entry && entry.element) {
              entry.element.muted = false;
              this.syncElementState(entry.mediaId, entry.element);
            }
          }
          this.pendingUnmuteElements.clear();
        }
      };

      const handleDocumentHidden = () => {
        if (!document.hidden || !this.activeInstanceId) {
          return;
        }

        this.pause(this.activeInstanceId);
      };

      window.addEventListener("click", handleInteraction, { capture: true });
      window.addEventListener("touchstart", handleInteraction, { capture: true, passive: true });
      document.addEventListener("visibilitychange", handleDocumentHidden);
    }
  }

  register(handle: RegisteredMediaHandle) {
    mediaRegistry.register(handle);
    this.restoreSession(handle.mediaId, handle.element);
  }

  unregister(instanceId: string) {
    const entry = mediaRegistry.get(instanceId);

    if (!entry) {
      if (this.activeInstanceId === instanceId) {
        this.activeInstanceId = null;
      }
      return;
    }

    this.syncElementState(entry.mediaId, entry.element);

    if (this.activeInstanceId === instanceId) {
      this.activeInstanceId = null;
    }

    mediaRegistry.unregister(instanceId);
  }

  getSession(mediaId: string) {
    return mediaSessionStore.get(mediaId);
  }

  hasSession(mediaId: string) {
    return mediaSessionStore.has(mediaId);
  }

  updateSession(
    mediaId: string,
    patch: Parameters<typeof mediaSessionStore.update>[1],
  ) {
    return mediaSessionStore.update(mediaId, patch);
  }

  setGlobalMuted(muted: boolean) {
    mediaSessionStore.setGlobalMuted(muted);
  }

  restoreSession(mediaId: string, element: HTMLMediaElement) {
    if (!mediaSessionStore.has(mediaId)) {
      return;
    }

    const session = mediaSessionStore.get(mediaId);

    if (element.muted !== session.muted) {
      element.muted = session.muted;
    }

    if (Math.abs(element.volume - session.volume) > 0.01) {
      element.volume = session.volume;
    }

    if (
      session.currentTime > 0 &&
      element.readyState >= 1 &&
      Math.abs(element.currentTime - session.currentTime) > 0.25
    ) {
      try {
        element.currentTime = session.currentTime;
      } catch {}
    }
  }

  syncElementState(mediaId: string, element: HTMLMediaElement) {
    mediaSessionStore.update(mediaId, {
      currentTime: element.currentTime || 0,
      muted: element.muted,
      volume: element.volume,
    });
  }

  async requestPlay(instanceId: string) {
    const entry = mediaRegistry.get(instanceId);
    if (!entry) return false;
    const requestVersion = ++this.playRequestVersion;

    if (this.activeInstanceId && this.activeInstanceId !== instanceId) {
      this.pause(this.activeInstanceId);
    }

    this.restoreSession(entry.mediaId, entry.element);
    this.activeInstanceId = instanceId;

    if (entry.kind === "video" && this.shouldPreferAudiblePlayback()) {
      entry.element.muted = false;
    }

    try {
      await entry.element.play();

      if (
        this.playRequestVersion !== requestVersion ||
        this.activeInstanceId !== instanceId
      ) {
        entry.element.pause();
        return false;
      }

      this.syncElementState(entry.mediaId, entry.element);
      return true;
    } catch (error) {
      if ((error as Error)?.name !== "NotAllowedError") {
        if (this.activeInstanceId === instanceId) {
          this.activeInstanceId = null;
        }
        return false;
      }

      if (entry.kind === "video" && !entry.element.muted) {
        entry.element.muted = true;
        this.syncElementState(entry.mediaId, entry.element);

        try {
          await entry.element.play();

          if (
            this.playRequestVersion !== requestVersion ||
            this.activeInstanceId !== instanceId
          ) {
            entry.element.pause();
            return false;
          }

          if (this.shouldPreferAudiblePlayback()) {
            this.pendingUnmuteElements.add(instanceId);
          }
          
          return true;
        } catch {}
      }

      if (this.activeInstanceId === instanceId) {
        this.activeInstanceId = null;
      }

      return false;
    }
  }

  pause(instanceId: string) {
    const entry = mediaRegistry.get(instanceId);
    this.pendingUnmuteElements.delete(instanceId);

    if (!entry) {
      if (this.activeInstanceId === instanceId) {
        this.activeInstanceId = null;
      }
      return;
    }

    this.syncElementState(entry.mediaId, entry.element);
    entry.element.pause();

    if (this.activeInstanceId === instanceId) {
      this.activeInstanceId = null;
    }
  }

  handleNativePlay(instanceId: string) {
    if (this.activeInstanceId && this.activeInstanceId !== instanceId) {
      this.pause(this.activeInstanceId);
    }

    this.activeInstanceId = instanceId;
  }

  handleNativePause(instanceId: string) {
    this.pendingUnmuteElements.delete(instanceId);
    if (this.activeInstanceId === instanceId) {
      this.activeInstanceId = null;
    }
  }

  handleVisibilityChange(
    instanceId: string,
    visibilityState: MediaVisibilityState,
  ) {
    const entry = mediaRegistry.get(instanceId);
    if (!entry) return;

    mediaRegistry.setVisibility(instanceId, visibilityState);

    if (visibilityState !== MediaVisibilityState.INACTIVE) {
      return;
    }

    if (this.activeInstanceId === instanceId) {
      this.pause(instanceId);
    }

    if (getMediaReleasePolicy(entry.kind, visibilityState)) {
      entry.release?.();
    }
  }
}

export const playbackManager = new PlaybackManager();
