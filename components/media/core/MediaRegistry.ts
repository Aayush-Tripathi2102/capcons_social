import { MediaVisibilityState, RegisteredMediaHandle } from "./types";

interface MediaRegistryEntry extends RegisteredMediaHandle {
  visibilityState: MediaVisibilityState;
}

export class MediaRegistry {
  private entries = new Map<string, MediaRegistryEntry>();

  register(handle: RegisteredMediaHandle) {
    this.entries.set(handle.instanceId, {
      ...handle,
      visibilityState: MediaVisibilityState.INACTIVE,
    });
  }

  unregister(instanceId: string) {
    this.entries.delete(instanceId);
  }

  get(instanceId: string) {
    return this.entries.get(instanceId);
  }

  setVisibility(instanceId: string, visibilityState: MediaVisibilityState) {
    const entry = this.entries.get(instanceId);
    if (!entry) return;

    entry.visibilityState = visibilityState;
  }
}

export const mediaRegistry = new MediaRegistry();
