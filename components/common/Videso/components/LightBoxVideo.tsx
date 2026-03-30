import { useEffect, useRef, useState } from "react";

export default function LightboxVideo({
  src,
  isActive,
  timeMapRef,
}: {
  src: string;
  isActive: boolean;
  timeMapRef?: React.MutableRefObject<Record<string, number>>;
}) {
  const [loading, setLoading] = useState(true);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const vid = ref.current;
    if (!vid) return;

    if (isActive) {
      if (timeMapRef && timeMapRef.current[src] && vid.readyState >= 1) {
        vid.currentTime = timeMapRef.current[src];
      }
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [isActive, src, timeMapRef]);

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
        autoPlay={false}
        playsInline
        preload="metadata"
        className="max-w-[100vw] max-h-[100vh] object-contain"
        onCanPlay={() => setLoading(false)}
        onWaiting={() => setLoading(true)}
        onPlaying={() => setLoading(false)}
        onLoadedMetadata={(e) => {
          if (timeMapRef && timeMapRef.current[src] && isActive) {
            e.currentTarget.currentTime = timeMapRef.current[src];
          }
        }}
        onTimeUpdate={(e) => {
          if (timeMapRef && isActive) {
            timeMapRef.current[src] = e.currentTarget.currentTime;
          }
        }}
        onClick={(e) => e.stopPropagation()} // Prevent closing lightbox when clicking video
      />
    </div>
  );
}