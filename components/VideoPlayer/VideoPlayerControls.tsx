"use client";

import {
  CaptionsButton,
  Controls,
  FullscreenButton,
  MuteButton,
  PlayButton,
  PlaybackRateButton,
  Popover,
  SeekButton,
  Slider,
  Time,
  TimeSlider,
  Tooltip,
  VolumeSlider,
  usePlayer,
} from "@videojs/react";
import {
  Captions,
  CaptionsOff,
  LoaderCircle,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import { GrBackTen, GrForwardTen } from "react-icons/gr";
import {
  forwardRef,
  type ComponentProps,
  type MouseEventHandler,
  type ReactElement,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";
import type { VideoPlayerControlsVariant } from "./VideoPlayer";

const SEEK_TIME = 10;

interface VideoPlayerControlsProps {
  variant?: VideoPlayerControlsVariant;
  onExpand?: MouseEventHandler<HTMLButtonElement>;
}

export function VideoPlayerControls({
  variant = "full",
  onExpand,
}: VideoPlayerControlsProps) {
  return (
    <Controls.Root
      className={cn(
        "media-surface media-controls",
        variant === "compact" &&
          "media-controls--compact rounded-2xl! bottom-2.5! p-0! px-2! gap-0!",
      )}
    >
      <Tooltip.Provider>
        {variant === "compact" ? (
          <>
            <CompactPlaybackGroup />
            <CompactTimeline />
            <CompactUtilityGroup onExpand={onExpand} />
          </>
        ) : (
          <>
            <PlaybackGroup />
            <Timeline />
            <UtilityGroup />
          </>
        )}
      </Tooltip.Provider>
    </Controls.Root>
  );
}

function PlaybackGroup() {
  return (
    <div className="media-button-group">
      <TooltipControl
        content="Play or pause"
        trigger={
          <PlayButton
            onClick={(e) => {
              e.stopPropagation();
            }}
            className="media-button--play"
            render={<Button />}
          >
            <RotateCcw className="media-icon media-icon--restart" />
            <Play className="media-icon media-icon--play" />
            <Pause className="media-icon media-icon--pause" />
          </PlayButton>
        }
      />

      <TooltipControl
        content={`Seek backward ${SEEK_TIME} seconds`}
        trigger={
          <SeekButton
            seconds={-SEEK_TIME}
            className="media-button--seek"
            render={<Button />}
          >
            <GrBackTen className="size-5" />
          </SeekButton>
        }
      />

      <TooltipControl
        content={`Seek forward ${SEEK_TIME} seconds`}
        trigger={
          <SeekButton
            seconds={SEEK_TIME}
            className="media-button--seek"
            render={<Button />}
          >
            <GrForwardTen className="size-5" />
          </SeekButton>
        }
      />
    </div>
  );
}

function CompactPlaybackGroup() {
  return (
    <div className="media-button-group">
      <TooltipControl
        content="Play or pause"
        trigger={
          <PlayButton
            onClick={(e) => {
              e.stopPropagation();
            }}
            className="media-button--play"
            render={<Button />}
          >
            <RotateCcw className="media-icon media-icon--restart" />
            <Play className="media-icon media-icon--play" />
            <Pause className="media-icon media-icon--pause" />
          </PlayButton>
        }
      />
    </div>
  );
}

function Timeline() {
  return (
    <div className="media-time-controls">
      <Time.Value type="current" className="media-time" />
      <PlayerTimeline />
      <Time.Value type="duration" className="media-time" />
    </div>
  );
}

function CompactTimeline() {
  return (
    <div className="media-time-controls media-time-controls--compact">
      <PlayerTimeline />
    </div>
  );
}

function PlayerTimeline() {
  return (
    <TimeSlider.Root className="media-slider">
      <TimeSlider.Track className="media-slider__track">
        <TimeSlider.Fill className="media-slider__fill" />
        <TimeSlider.Buffer className="media-slider__buffer" />
      </TimeSlider.Track>
      <TimeSlider.Thumb className="media-slider__thumb" />

      <div className="media-surface media-preview media-slider__preview">
        <Slider.Thumbnail className="media-preview__thumbnail" />
        <TimeSlider.Value
          type="pointer"
          className="media-time media-preview__time"
        />
        <LoaderCircle className="media-preview__spinner media-icon animate-spin" />
      </div>
    </TimeSlider.Root>
  );
}

function UtilityGroup() {
  return (
    <div className="media-button-group">
      <TooltipControl
        content="Toggle playback speed"
        trigger={
          <PlaybackRateButton
            className="media-button--playback-rate"
            render={<Button />}
          />
        }
      />

      <VolumePopover />

      <TooltipControl
        content="Toggle captions"
        trigger={
          <CaptionsButton
            className="media-button--captions"
            render={<Button />}
          >
            <CaptionsOff className="media-icon media-icon--captions-off" />
            <Captions className="media-icon media-icon--captions-on" />
          </CaptionsButton>
        }
      />

      <NativeFullscreenControl />
    </div>
  );
}

function CompactUtilityGroup({
  onExpand,
}: {
  onExpand?: MouseEventHandler<HTMLButtonElement>;
}) {
  return (
    <div className="media-button-group">
      <VolumePopover />
      {onExpand ? (
        <ExpandControl onExpand={onExpand} />
      ) : (
        <NativeFullscreenControl />
      )}
    </div>
  );
}

function NativeFullscreenControl() {
  return (
    <TooltipControl
      content="Fullscreen"
      trigger={
        <FullscreenButton
          className="media-button--fullscreen"
          render={<Button />}
        >
          <Maximize className="media-icon media-icon--fullscreen-enter" />
          <Minimize className="media-icon media-icon--fullscreen-exit" />
        </FullscreenButton>
      }
    />
  );
}

function ExpandControl({
  onExpand,
}: {
  onExpand: MouseEventHandler<HTMLButtonElement>;
}) {
  return (
    <TooltipControl
      content="Open in lightbox"
      trigger={
        <Button
          className="media-button--expand"
          aria-label="Open in lightbox"
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            onExpand(event);
          }}
        >
          <Maximize className="media-icon" />
        </Button>
      }
    />
  );
}

function TooltipControl({
  trigger,
  content,
}: {
  trigger: ReactElement;
  content?: ReactNode;
}) {
  return (
    <Tooltip.Root side="top">
      <Tooltip.Trigger render={trigger} />
      <Tooltip.Popup className="media-surface media-tooltip">
        {content}
      </Tooltip.Popup>
    </Tooltip.Root>
  );
}

const Button = forwardRef<HTMLButtonElement, ComponentProps<"button">>(
  function Button({ className, ...props }, ref) {
    return (
      <button
        ref={ref}
        type="button"
        className={`media-button media-button--subtle media-button--icon ${className ?? ""}`}
        {...props}
      />
    );
  },
);

function VolumePopover() {
  const volumeUnsupported = usePlayer(
    (state) => state.volumeAvailability === "unsupported",
  );

  const muteButton = (
    <MuteButton className="media-button--mute" render={<Button />}>
      <VolumeX className="media-icon media-icon--volume-off" />
      <Volume1 className="media-icon media-icon--volume-low" />
      <Volume2 className="media-icon media-icon--volume-high" />
    </MuteButton>
  );

  if (volumeUnsupported) {
    return muteButton;
  }

  return (
    <Popover.Root openOnHover delay={200} closeDelay={100} side="top">
      <Popover.Trigger render={muteButton} />
      <Popover.Popup className="media-surface media-popover media-popover--volume">
        <VolumeSlider.Root
          className="media-slider"
          orientation="vertical"
          thumbAlignment="edge"
        >
          <VolumeSlider.Track className="media-slider__track">
            <VolumeSlider.Fill className="media-slider__fill" />
          </VolumeSlider.Track>
          <VolumeSlider.Thumb className="media-slider__thumb media-slider__thumb--persistent" />
        </VolumeSlider.Root>
      </Popover.Popup>
    </Popover.Root>
  );
}
