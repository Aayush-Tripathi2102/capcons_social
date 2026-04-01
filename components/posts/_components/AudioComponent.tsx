"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { motion, AnimatePresence } from "motion/react";
import { Download, Music2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { useMediaVisibility } from "@/components/media/hooks/useMediaVisibility";
import { useMediaPlayback } from "@/components/media/hooks/useMediaPlayback";
import { MediaAudio } from "./type";

function formatSeconds(secs: number): string {
  if (!Number.isFinite(secs) || secs < 0) return "0:00";
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function seededWaveform(length = 48, seed = 42): number[] {
  return Array.from({ length }, (_, i) => {
    const x = Math.sin(seed + i * 2.3) * 10000;
    const r = x - Math.floor(x);
    return 0.15 + 0.72 * Math.abs(Math.sin(i * 0.55 + r));
  });
}

interface MiniOrbProps {
  playing: boolean;
  progress: number; // 0–1
}

function MiniOrb({ playing, progress }: MiniOrbProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const tRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const SIZE = 44;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    canvas.style.width = `${SIZE}px`;
    canvas.style.height = `${SIZE}px`;
    ctx.scale(dpr, dpr);

    const cx = SIZE / 2;
    const cy = SIZE / 2;

    const draw = () => {
      ctx.clearRect(0, 0, SIZE, SIZE);
      tRef.current += playing ? 0.04 : 0.008;
      const t = tRef.current;

      const pulseR = 18 + (playing ? Math.sin(t * 2.1) * 2.5 : 0);
      const grad = ctx.createRadialGradient(
        cx,
        cy,
        pulseR * 0.3,
        cx,
        cy,
        pulseR,
      );
      grad.addColorStop(0, `hsla(220,70%,65%,${playing ? 0.55 : 0.25})`);
      grad.addColorStop(0.5, `hsla(240,60%,55%,${playing ? 0.3 : 0.1})`);
      grad.addColorStop(1, "hsla(240,60%,55%,0)");
      ctx.beginPath();
      ctx.arc(cx, cy, pulseR + 3, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.beginPath();
      const points = 7;
      for (let i = 0; i <= points; i++) {
        const angle = (i / points) * Math.PI * 2 - Math.PI / 2;
        const noise = playing
          ? 1 + 0.18 * Math.sin(t * 3.1 + i * 1.4) * Math.cos(t * 1.7 + i)
          : 1 + 0.04 * Math.sin(t + i);
        const r = 13 * noise;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.closePath();

      const innerGrad = ctx.createRadialGradient(cx - 3, cy - 3, 1, cx, cy, 14);
      innerGrad.addColorStop(
        0,
        playing ? "hsl(220,80%,75%)" : "hsl(220,40%,55%)",
      );
      innerGrad.addColorStop(
        1,
        playing ? "hsl(250,75%,50%)" : "hsl(230,30%,40%)",
      );
      ctx.fillStyle = innerGrad;
      ctx.shadowColor = playing ? "hsl(230,80%,60%)" : "transparent";
      ctx.shadowBlur = playing ? 10 : 0;
      ctx.fill();
      ctx.shadowBlur = 0;

      if (progress > 0) {
        ctx.beginPath();
        ctx.arc(
          cx,
          cy,
          19,
          -Math.PI / 2,
          -Math.PI / 2 + progress * Math.PI * 2,
        );
        ctx.strokeStyle = "hsl(220,80%,70%)";
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.stroke();
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, [playing, progress]);

  return (
    <canvas
      ref={canvasRef}
      className="shrink-0 rounded-full"
      style={{ width: 44, height: 44 }}
    />
  );
}

interface WaveformBarProps {
  amp: number;
  filled: boolean;
  active: boolean; // the bar currently being "played through"
}

function WaveformBar({ amp, filled, active }: WaveformBarProps) {
  return (
    <motion.div
      className="flex-1 w-[3px] sm:w-[4px] rounded-full"
      style={{ height: `${Math.max(15, amp * 100)}%` }}
      animate={{
        backgroundColor: active
          ? "hsl(220,80%,65%)"
          : filled
            ? "var(--foreground)"
            : "var(--muted-foreground)",
        scaleY: active ? [1, 1.3, 1] : 1,
      }}
      transition={{
        backgroundColor: { duration: 0.15 },
        scaleY: active
          ? { repeat: Infinity, duration: 0.5, ease: "easeInOut" }
          : { duration: 0 },
      }}
    />
  );
}

interface AudioBlockProps {
  audio: MediaAudio;
  className?: string;
}

export function AudioComponent({ audio, className }: AudioBlockProps) {
  const waveformRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0); // 0–1
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loading, setLoading] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [containerWidth, setContainerWidth] = useState(0);
  const { ref: visibilityRef, visibilityState } = useMediaVisibility({
    active: true,
  });
  const {
    elementRef: audioRef,
    mediaRef,
    muted,
    playing,
    requestPlay,
    pause,
    toggleMute,
    handleLoadedMetadata: handleLoadedMetadataShared,
    handlePause: handlePauseShared,
    handlePlay: handlePlayShared,
    handleTimeUpdate: handleTimeUpdateShared,
    handleVolumeChange: handleVolumeChangeShared,
    syncSession,
  } = useMediaPlayback<HTMLAudioElement>({
    kind: "audio",
    mediaId: `audio:${audio.url}`,
    defaultMuted: false,
    visibilityState,
  });

  useEffect(() => {
    const el = waveformRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      setContainerWidth(entries[0].contentRect.width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const originalWaveform = useMemo(
    () => audio.waveform ?? seededWaveform(120, audio.url?.charCodeAt(0) ?? 42),
    [audio.waveform, audio.url],
  );

  const waveform = useMemo(() => {
    const footprint = 4;
    const padding = 16;
    const activeWidth = containerWidth > padding ? containerWidth - padding : 300;
    const targetCount = Math.max(25, Math.floor(activeWidth / footprint));
    
    if (originalWaveform.length === targetCount || originalWaveform.length === 0) {
      return originalWaveform;
    }
    
    const step = originalWaveform.length / targetCount;
    return Array.from({ length: targetCount }, (_, i) => {
      const idx = Math.min(originalWaveform.length - 1, Math.floor(i * step));
      return originalWaveform[idx];
    });
  }, [originalWaveform, containerWidth]);

  const toggle = useCallback(async () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      pause(true);
    } else {
      setLoading(true);
      try {
        await requestPlay();
      } catch {
      } finally {
        setLoading(false);
      }
    }
  }, [audioRef, pause, playing, requestPlay]);

  const handleTimeUpdate = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    const dur = el.duration || 1;
    setCurrentTime(el.currentTime);
    setProgress(el.currentTime / dur);
  }, [audioRef]);

  const handleLoadedMetadata = useCallback(() => {
    const el = audioRef.current;
    if (el) setDuration(el.duration);
  }, [audioRef]);

  const handleEnded = useCallback(() => {
    setProgress(0);
    setCurrentTime(0);
    if (audioRef.current) audioRef.current.currentTime = 0;
    pause(false);
  }, [audioRef, pause]);

  const handleWaveformClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const el = audioRef.current;
      if (!el || !duration) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const ratio = Math.max(
        0,
        Math.min(1, (e.clientX - rect.left) / rect.width),
      );
      el.currentTime = ratio * duration;
      setProgress(ratio);
      syncSession();
    },
    [audioRef, duration, syncSession],
  );

  const handleDownload = useCallback(
    async (e: React.MouseEvent) => {
      e.preventDefault();
      try {
        const proxyUrl = `/api/download?url=${encodeURIComponent(audio.url)}${audio.title ? `&name=${encodeURIComponent(audio.title)}` : ""}`;

        const a = document.createElement("a");
        a.href = proxyUrl;
        a.download = audio.title ?? "audio";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } catch (error) {
        console.error("Download failed:", error);
        window.open(audio.url, "_blank");
      }
    },
    [audio.url, audio.title],
  );

  const activeBarIndex = Math.floor(progress * waveform.length);
  const displayDuration =
    duration > 0 ? formatSeconds(duration) : (audio.duration ?? "--:--");
  const displayTime = formatSeconds(currentTime);

  return (
    <motion.div
      ref={visibilityRef}
      className={cn(
        "relative mt-3 rounded-2xl border! border-border/60! overflow-hidden",
        "bg-linear-to-br from-background via-muted/30 to-background",
        "p-3 flex items-center gap-3 select-none",
        "  transition-shadow duration-300",
        className,
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      {audio.url && (
        <audio
          ref={mediaRef}
          src={audio.url}
          muted={muted}
          preload="metadata"
          onTimeUpdate={(event) => {
            handleTimeUpdate();
            handleTimeUpdateShared(event);
          }}
          onLoadedMetadata={(event) => {
            handleLoadedMetadata();
            handleLoadedMetadataShared(event);
          }}
          onEnded={handleEnded}
          onWaiting={() => setLoading(true)}
          onCanPlay={() => setLoading(false)}
          onPlay={(event) => {
            handlePlayShared(event);
            setLoading(false);
          }}
          onPause={handlePauseShared}
          onVolumeChange={handleVolumeChangeShared}
        />
      )}

      <div className="relative shrink-0">
        <AnimatePresence mode="wait">
          {audio.cover ? (
            <motion.div
              key="cover"
              className="relative h-11 w-11 rounded-xl overflow-hidden shrink-0"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <Image
                src={audio.cover}
                alt={audio.title ?? "Cover"}
                width={44}
                height={44}
                className={cn(
                  "h-full w-full object-cover transition-all duration-500",
                  playing && "scale-105",
                )}
              />
              {playing && (
                <motion.div
                  className="absolute inset-0 bg-linear-to-tr from-blue-500/20 to-transparent"
                  animate={{ opacity: [0.3, 0.7, 0.3] }}
                  transition={{
                    repeat: Infinity,
                    duration: 2,
                    ease: "easeInOut",
                  }}
                />
              )}
            </motion.div>
          ) : (
            <motion.div
              key="orb"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <MiniOrb playing={playing} progress={progress} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
        <div className="flex items-baseline justify-between gap-2">
          <div className="min-w-0">
            {audio.title && (
              <p className="text-[13px] font-semibold leading-tight truncate text-foreground">
                {audio.title}
              </p>
            )}
            {audio.artist && (
              <p className="text-[11px] text-muted-foreground truncate leading-tight">
                {audio.artist}
              </p>
            )}
            {!audio.title && !audio.artist && (
              <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                <Music2 className="h-3 w-3" />
                Audio
              </p>
            )}
          </div>
          <span className="text-[10px] tabular-nums text-muted-foreground shrink-0 font-mono">
            {displayTime} / {displayDuration}
          </span>
        </div>

        <div
          ref={waveformRef}
          className="flex items-center gap-[2px] sm:gap-[2px] h-12 p-2 w-full cursor-pointer group/wave"
          onClick={handleWaveformClick}
          role="slider"
          aria-label="Audio progress"
          aria-valuenow={Math.round(progress * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === " ") {
              e.preventDefault();
              void toggle();
            }
            if (e.key === "ArrowRight" && audioRef.current)
              audioRef.current.currentTime = Math.min(
                duration,
                audioRef.current.currentTime + 5,
              );
            if (e.key === "ArrowLeft" && audioRef.current)
              audioRef.current.currentTime = Math.max(
                0,
                audioRef.current.currentTime - 5,
              );
          }}
        >
          {waveform.map((amp, i) => (
            <WaveformBar
              key={i}
              amp={amp}
              filled={i / waveform.length <= progress}
              active={playing && i === activeBarIndex}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-col items-center gap-1.5 shrink-0">
        <motion.button
          onClick={() => void toggle()}
          className={cn(
            "h-9 w-9 rounded-full flex items-center justify-center",
            "bg-foreground cursor-pointer text-background",
            "hover:opacity-85 active:scale-95 transition-opacity",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          )}
          whileTap={{ scale: 0.9 }}
          aria-label={playing ? "Pause" : "Play"}
        >
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.span
                key="spinner"
                className="h-4 w-4 border-2 border-background/30 border-t-background rounded-full"
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 0.7, ease: "linear" }}
                initial={{ opacity: 0 }}
                exit={{ opacity: 0 }}
              />
            ) : playing ? (
              <motion.span
                key="pause"
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                transition={{ duration: 0.12 }}
              >
                <Pause className="h-4 w-4" />
              </motion.span>
            ) : (
              <motion.span
                key="play"
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                transition={{ duration: 0.12 }}
              >
                <Play className="h-4 w-4 ml-0.5" />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>

        <motion.div
          className="flex items-center gap-1"
          animate={{ opacity: hovered ? 1 : 0.4 }}
          transition={{ duration: 0.2 }}
        >
          <button
            onClick={toggleMute}
            className="text-muted-foreground cursor-pointer hover:text-foreground transition-colors p-0.5 rounded"
            aria-label={muted ? "Unmute" : "Mute"}
          >
            {muted ? (
              <VolumeX className="h-3.5 w-3.5" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            onClick={handleDownload}
            className="text-muted-foreground cursor-pointer hover:text-foreground transition-colors p-0.5 rounded"
            aria-label="Download audio"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}
