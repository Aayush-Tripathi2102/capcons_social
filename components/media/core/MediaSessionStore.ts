import { MediaSessionSnapshot } from "./types";



export class MediaSessionStore {
  private sessions = new Map<string, MediaSessionSnapshot>();
  private globalMuted = false;
  private globalVolume = 1;

  has(mediaId: string) {
    return this.sessions.has(mediaId);
  }

  get(mediaId: string): MediaSessionSnapshot {
    if (this.sessions.has(mediaId)) {
      return this.sessions.get(mediaId)!;
    }
    return {
      currentTime: 0,
      muted: this.globalMuted,
      volume: this.globalVolume,
    };
  }

  update(
    mediaId: string,
    patch: Partial<MediaSessionSnapshot>,
  ): MediaSessionSnapshot {
    const nextSession = {
      ...this.get(mediaId),
      ...patch,
    };

    if (patch.volume !== undefined) {
      this.globalVolume = patch.volume;
    }

    this.sessions.set(mediaId, nextSession);
    return nextSession;
  }

  setGlobalMuted(muted: boolean) {
    this.globalMuted = muted;
  }

  getGlobalMuted() {
    return this.globalMuted;
  }

  delete(mediaId: string) {
    this.sessions.delete(mediaId);
  }
}

export const mediaSessionStore = new MediaSessionStore();
