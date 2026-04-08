import { useCallback, type SyntheticEvent } from "react";
import { MediaVisibilityState } from "@/components/media/core/types";
import { useMediaPlayback } from "@/components/media/hooks/useMediaPlayback";
import { VideoPlayer } from "@/components/VideoPlayer/VideoPlayer";

export default function LightboxVideo({
  src,
  isActive,
}: {
  src: string;
  isActive: boolean;
}) {
  const {
    mediaRef,
    muted,
    requestPlay,
    handleLoadedMetadata,
    handlePause,
    handlePlay,
    handleTimeUpdate,
    handleVolumeChange,
  } = useMediaPlayback<HTMLVideoElement>({
    kind: "video",
    mediaId: `video:${src}`,
    autoPlay: false,
    defaultMuted: false,
    visibilityState: isActive
      ? MediaVisibilityState.ACTIVE
      : MediaVisibilityState.INACTIVE,
  });

  const handleLightboxLoadedMetadata = useCallback(
    (event: SyntheticEvent<HTMLVideoElement>) => {
      handleLoadedMetadata(event);

      if (!isActive) {
        return;
      }

      void requestPlay();
    },
    [handleLoadedMetadata, isActive, requestPlay],
  );

  return (
    <div
      className="inner-lightbox-video relative flex h-full w-full items-center justify-center md:p-20"
      onClick={(event) => event.stopPropagation()}
      onDoubleClick={(event) => event.stopPropagation()}
      onWheel={(event) => event.stopPropagation()}
    >
      <VideoPlayer
        src={src}
        className="max-h-screen w-full h-full max-w-screen"
        videoRef={mediaRef}
        videoProps={{
          muted,
          onLoadedMetadata: handleLightboxLoadedMetadata,
          onTimeUpdate: handleTimeUpdate,
          onPlay: handlePlay,
          onPause: handlePause,
          onVolumeChange: handleVolumeChange,
        }}
      />
    </div>
  );
}
