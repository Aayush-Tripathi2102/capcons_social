"use client";

import {
  BufferingIndicator,
  Container,
  ErrorDialog,
  PlayButton,
  Poster,
  createPlayer,
} from "@videojs/react";
import { Video, videoFeatures } from "@videojs/react/video";
import { LoaderCircle, Pause, Play } from "lucide-react";
import { isValidElement } from "react";

import { cn } from "@/lib/utils";
import type { VideoPlayerProps } from "./VideoPlayer";
import { VideoPlayerControls } from "./VideoPlayerControls";
import "./player.css";
import { Button } from "../ui/button";

const Player = createPlayer({ features: videoFeatures });

export function VideoPlayerShell({
  src,
  className,
  style,
  poster,
  videoProps,
  videoRef,
  controlsVariant = "full",
  onExpand,
}: VideoPlayerProps) {
  return (
    <Player.Provider>
      <Container
        className={cn(
          "media-default-skin media-default-skin--video",
          controlsVariant === "compact" && "media-default-skin--compact",
          className,
        )}
        style={style}
      >
        <Video
          ref={videoRef}
          src={src}
          playsInline
          preload="metadata"
          {...videoProps}
        />

        <PlayButton
          className="absolute inset-0 z-1 block h-full w-full cursor-pointer bg-transparent outline-none"
          render={<div role="button" tabIndex={-1} />}
        />

        {poster && (
          <Poster
            src={typeof poster === "string" ? poster : undefined}
            render={
              typeof poster === "function"
                ? poster
                : isValidElement(poster)
                  ? () => poster
                  : undefined
            }
          />
        )}

        <BufferingIndicator
          render={(props) => (
            <div {...props} className="media-buffering-indicator">
              <div className="media-surface">
                <LoaderCircle className="media-icon animate-spin" />
              </div>
            </div>
          )}
        />

        <ErrorDialog.Root>
          <ErrorDialog.Popup className="media-error">
            <div className="media-error__dialog media-surface">
              <div className="media-error__content">
                <ErrorDialog.Title className="media-error__title">
                  Something went wrong.
                </ErrorDialog.Title>
                <ErrorDialog.Description className="media-error__description" />
              </div>
              <div className="media-error__actions">
                <ErrorDialog.Close className="media-button media-button--primary">
                  OK
                </ErrorDialog.Close>
              </div>
            </div>
          </ErrorDialog.Popup>
        </ErrorDialog.Root>

        <VideoPlayerControls variant={controlsVariant} onExpand={onExpand} />
        <div className="media-overlay" />
      </Container>
    </Player.Provider>
  );
}
