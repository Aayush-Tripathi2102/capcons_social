import { useState } from "react";
import { MediaVisibilityState } from "@/components/media/core/types";
import { useMediaPlayback } from "@/components/media/hooks/useMediaPlayback";

export default function LightboxVideo({
  src,
  isActive,
}: {
  src: string;
  isActive: boolean;
}) {
  const [loading, setLoading] = useState(true);

  const [srcWithTime] = useState(src);

  const {
    mediaRef,
    handleLoadedMetadata,
    handlePause,
    handlePlay,
    handleTimeUpdate,
    handleVolumeChange,
  } = useMediaPlayback<HTMLVideoElement>({
    kind: "video",
    mediaId: `video:${src}`,
    autoPlay: isActive,
    defaultMuted: false,
    visibilityState: isActive
      ? MediaVisibilityState.ACTIVE
      : MediaVisibilityState.INACTIVE,
  });

  return (
    <div
      className="inner-lightbox-video relative flex h-full w-full items-center justify-center"
      onDoubleClick={(event) => event.stopPropagation()}
      onWheel={(event) => event.stopPropagation()}
    >
      {loading && isActive && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/30 border-t-white"></div>
        </div>
      )}
      <video
        ref={mediaRef}
        src={srcWithTime}
        controls
        autoPlay={false}
        playsInline
        preload="metadata"
        className="max-h-[100vh] max-w-[100vw] object-contain"
        onCanPlay={() => setLoading(false)}
        onWaiting={() => setLoading(true)}
        onPlaying={() => setLoading(false)}
        onLoadedMetadata={(event) => {
          handleLoadedMetadata(event);
          setLoading(false);
        }}
        onTimeUpdate={handleTimeUpdate}
        onPlay={handlePlay}
        onPause={handlePause}
        onVolumeChange={handleVolumeChange}
        onClick={(event) => event.stopPropagation()}
      />
    </div>
  );
}
