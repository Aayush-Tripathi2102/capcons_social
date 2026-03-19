import { useEffect, useRef, useState } from "react";
import { PhotoProvider, PhotoView } from "react-photo-view";
import "react-photo-view/dist/react-photo-view.css";

export interface MediaVideo {
  url: string;
  thumbnail?: string;
}

function LightboxVideo({ src, isActive }: { src: string; isActive: boolean }) {
  const [loading, setLoading] = useState(true);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const vid = ref.current;
    if (!vid) return;

    if (isActive) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
      vid.currentTime = 0;
    }
  }, [isActive]);

  return (
    <div 
      className="w-full h-full flex items-center justify-center relative inner-lightbox-video"
      onDoubleClick={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
    >
      {loading && isActive && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <div className="w-10 h-10 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
        </div>
      )}
      <video
        ref={ref}
        src={src}
        controls
        playsInline
        className="max-w-[100vw] max-h-[100vh] object-contain"
        onCanPlay={() => setLoading(false)}
        onWaiting={() => setLoading(true)}
        onPlaying={() => setLoading(false)}
        onClick={(e) => e.stopPropagation()} // Prevent closing lightbox when clicking video
      />
    </div>
  );
}

function VideoCell({
  video,
  overlay,
  className = "",
  style = {},
  isThumbnail = false,
}: {
  video: MediaVideo;
  overlay?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  isThumbnail?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  const toggle = (e: React.MouseEvent) => {
    if (isThumbnail) return;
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
      className={`relative overflow-hidden bg-black group ${className} ${isThumbnail ? 'cursor-zoom-in' : ''}`}
      style={style}
      onClick={(e) => {
        if (!isThumbnail) e.stopPropagation();
      }}
    >
      <video
        ref={ref}
        src={video.url}
        poster={video.thumbnail ?? undefined}
        muted
        loop
        playsInline
        className="w-full h-full object-cover"
        onPlay={() => !isThumbnail && setPlaying(true)}
        onPause={() => !isThumbnail && setPlaying(false)}
      />

      {overlay}

      {!overlay && (
        <button
          onClick={toggle}
          aria-label={playing ? "Pause" : "Play"}
          className={`absolute inset-0 flex items-center justify-center focus:outline-none ${isThumbnail ? 'pointer-events-none' : ''}`}
        >
          {!playing && (
            <span className={`bg-black/60 rounded-full p-3 backdrop-blur-sm transition-opacity opacity-90 ${isThumbnail ? '' : 'group-hover:opacity-100'}`}>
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

      {playing && !overlay && !isThumbnail && (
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
  const [visible, setVisible] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  if (!videos?.length) return null;

  if (videos.length === 1) {
    return (
      <div className="mt-3 rounded-2xl overflow-hidden border border-[#2f3336]/10">
        <VideoCell video={videos[0]} className="max-h-[512px] w-full" />
      </div>
    );
  }

  const count = Math.min(videos.length, 4);
  const hasMore = videos.length > 4;

  const gridClass =
    count === 2 ? "grid-cols-2" : count === 3 ? "grid-cols-2" : "grid-cols-2";

  return (
    <PhotoProvider
      onVisibleChange={(vis) => setVisible(vis)}
      onIndexChange={(index) => setActiveIndex(index)}
      // overlayRender={({ index, onIndexChange }) => (
      //   <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between px-4 pointer-events-none z-50">
      //     <button 
      //       onClick={(e) => { e.stopPropagation(); onIndexChange(index - 1); }} 
      //       className={`pointer-events-auto bg-black/50 text-white p-3 rounded-full hover:bg-black/80 transition-colors ${index === 0 ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
      //     >
      //       <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
      //         <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
      //       </svg>
      //     </button>
      //     <button 
      //       onClick={(e) => { e.stopPropagation(); onIndexChange(index + 1); }} 
      //       className={`pointer-events-auto bg-black/50 text-white p-3 rounded-full hover:bg-black/80 transition-colors ${index === videos.length - 1 ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
      //     >
      //       <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
      //         <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
      //       </svg>
      //     </button>
      //   </div>
      // )}

    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`mt-3 grid ${gridClass} gap-[2px] rounded-2xl overflow-hidden border border-[#2f3336]`}
      >
        {videos.map((v, index) => (
          <PhotoView
            key={index}
            width={1920}
            height={1080}
            render={({ attrs }) => (
              <div {...attrs} className="w-full h-full flex items-center justify-center">
                <LightboxVideo src={v.url} isActive={visible && activeIndex === index} />
              </div>
            )}
          >
            <div
              onClick={() => setActiveIndex(index)} // Trigger setting correct index before opening
              className={`relative bg-black ${
                count === 3 && index === 0 ? "row-span-2" : ""
              } ${index > 3 ? "hidden" : ""}`}
              style={{
                aspectRatio:
                  count === 2
                    ? "1/1"
                    : count === 3 && index === 0
                      ? "auto"
                      : "1/1",
                minHeight: count === 3 && index === 0 ? "240px" : undefined
              }}
            >
              <VideoCell
                video={v}
                isThumbnail
                className="w-full h-full"
                overlay={
                  hasMore && index === 3 ? (
                    <div className="absolute inset-0 bg-black/55 flex items-center justify-center pointer-events-none">
                      <span className="text-white font-bold text-2xl">
                        +{videos.length - 4}
                      </span>
                    </div>
                  ) : undefined
                }
              />
            </div>
          </PhotoView>
        ))}
      </div>
    </PhotoProvider>
  );
}
