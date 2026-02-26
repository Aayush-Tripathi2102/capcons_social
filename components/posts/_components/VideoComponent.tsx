import { useRef, useState } from "react";

export interface MediaVideo {
  url: string;
  thumbnail?: string;
}

function VideoCell({
  video,
  overlay,
  className = "",
  style = {},
}: {
  video: MediaVideo;
  overlay?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const vid = ref.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play();
      setPlaying(true);
    } else {
      vid.pause();
      setPlaying(false);
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!ref.current) return;
    ref.current.muted = !ref.current.muted;
    setMuted(ref.current.muted);
  };

  return (
    <div
      className={`relative overflow-hidden bg-black group ${className}`}
      style={style}
      onClick={(e) => e.stopPropagation()}
    >
      <video
        ref={ref}
        src={video.url}
        poster={video.thumbnail ?? undefined}
        muted
        loop
        playsInline
        className="w-full h-full object-cover"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />

      {overlay}

      {!overlay && (
        <button
          onClick={toggle}
          aria-label={playing ? "Pause" : "Play"}
          className="absolute inset-0 flex items-center justify-center focus:outline-none"
        >
          {!playing && (
            <span className="bg-black/60 rounded-full p-3 backdrop-blur-sm transition-opacity group-hover:opacity-100 opacity-90">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="white"
                className="w-7 h-7"
              >
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          )}
        </button>
      )}

      {playing && !overlay && (
        <button
          onClick={toggleMute}
          aria-label={muted ? "Unmute" : "Mute"}
          className="absolute bottom-2 right-2 bg-black/60 rounded-full p-1.5 backdrop-blur-sm focus:outline-none"
        >
          {muted ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="white"
              className="w-4 h-4"
            >
              <path d="M16.5 12A4.5 4.5 0 0 0 14 7.97V10.18l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.796 8.796 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zm-14.27-9L3 4.73 7.27 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.73 3zM12 4L9.91 6.09 12 8.18V4z" />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="white"
              className="w-4 h-4"
            >
              <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
            </svg>
          )}
        </button>
      )}
    </div>
  );
}

export function VideoComponent({ videos }: { videos: MediaVideo[] }) {
  if (!videos?.length) return null;

  const displayCount = Math.min(videos.length, 4);
  const extraCount = videos.length - 4;

  if (displayCount === 1) {
    return (
      <div className="mt-3 rounded-2xl overflow-hidden border border-[#2f3336]">
        <VideoCell video={videos[0]} className="max-h-[512px] w-full" />
      </div>
    );
  }

  if (displayCount === 2) {
    return (
      <div
        className="mt-3 grid grid-cols-2 gap-[2px] rounded-2xl overflow-hidden border border-[#2f3336]"
        onClick={(e) => e.stopPropagation()}
      >
        {videos.slice(0, 2).map((v, i) => (
          <VideoCell key={i} video={v} style={{ aspectRatio: "1/1" }} />
        ))}
      </div>
    );
  }

  if (displayCount === 3) {
    return (
      <div
        className="mt-3 grid grid-cols-2 gap-[2px] rounded-2xl overflow-hidden border border-[#2f3336]"
        style={{ gridTemplateRows: "1fr 1fr" }}
        onClick={(e) => e.stopPropagation()}
      >
        <VideoCell
          video={videos[0]}
          className="row-span-2"
          style={{ aspectRatio: "auto", minHeight: "240px" }}
        />
        <VideoCell video={videos[1]} style={{ aspectRatio: "1/1" }} />
        <VideoCell video={videos[2]} style={{ aspectRatio: "1/1" }} />
      </div>
    );
  }

  return (
    <div
      className="mt-3 grid grid-cols-2 gap-[2px] rounded-2xl overflow-hidden border border-[#2f3336]"
      onClick={(e) => e.stopPropagation()}
    >
      {videos.slice(0, 4).map((v, i) => (
        <VideoCell
          key={i}
          video={v}
          style={{ aspectRatio: "1/1" }}
          overlay={
            i === 3 && extraCount > 0 ? (
              <div className="absolute inset-0 bg-black/55 flex items-center justify-center pointer-events-none">
                <span className="text-white font-bold text-2xl">
                  +{extraCount}
                </span>
              </div>
            ) : undefined
          }
        />
      ))}
    </div>
  );
}
