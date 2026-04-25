"use client";
import {
  PostProps,
  PostMediaType,
  PollOption,
} from "../posts/_components/type";
import { AudioComponent } from "../posts/_components/AudioComponent";
import { BlogComponent } from "../posts/_components/BlogComponent";
import { DocComponent } from "../posts/_components/DocumentComponent";
import { EventComponent } from "../posts/_components/EventComponent";
import { LinkComponent } from "../posts/_components/LinkComponent";
import { LocationComponent } from "../posts/_components/LocationComponent";
import { PollComponent } from "../posts/_components/PollComponent";
import { ThreadComponent } from "../posts/_components/ThreadComponent";
import { Skeleton } from "@/components/ui/skeleton";
import dynamic from "next/dynamic";

const ImageComponent = dynamic(
  () =>
    import("@/components/common/Images/ImageComponent").then(
      (mod) => mod.ImageComponent,
    ),
  {
    ssr: false,
    loading: () => (
      <Skeleton className="my-2 h-64 w-full bg-emerald-500 rounded-2xl" />
    ),
  },
);
const VideoComponent = dynamic(
  () =>
    import("@/components/common/Videso/VideoComponent").then(
      (mod) => mod.VideoComponent,
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="my-2 h-64 w-full rounded-2xl" />,
  },
);

export function NestedMedia({
  media,
  postId,
  isVoted,
  votedOptionId,
  options,
  totalVotes,
  variant = "feed",
}: {
  media: NonNullable<PostProps["data"]["media"]>;
  mediaType?: PostMediaType;
  postId?: string;
  isVoted?: boolean;
  options?: PollOption[];
  votedOptionId?: string | null;
  totalVotes?: number;
  variant?: "feed" | "message";
}) {
  if (!media) return null;

  const isSingleImage = (media.images?.length ?? 0) === 1;

  const renderContent = () => {
    if (media.images?.length)
      return (
        <ImageComponent
          isSingle={media.images.length === 1}
          hasMore={media.images.length > 4}
          images={media.images}
          variant={variant}
        />
      );
    if (media.videos?.length) return <VideoComponent videos={media.videos} variant={variant} />;
    if (media.audio) return <AudioComponent audio={media.audio} />;
    if (media.doc) return <DocComponent doc={media.doc} />;
    if (media.link) return <LinkComponent link={media.link} />;
    if (media.poll)
      return (
        <PollComponent
          {...media.poll}
          postId={postId}
          isVoted={isVoted}
          votedOptionId={votedOptionId}
          options={options ?? []}
          totalVotes={totalVotes}
        />
      );
    if (media.location) return <LocationComponent location={media.location} />;
    if (media.event) return <EventComponent event={media.event} />;
    if (media.blog) return <BlogComponent blog={media.blog} />;
    if (media.thread) return <ThreadComponent thread={media.thread} />;
    return null;
  };

  const content = renderContent();
  if (!content) return null;

  const isMessage = variant === "message";
  const isVideo = !!media.videos?.length;

  return (
    <div
      onClick={(e) => {
        if (!isMessage) e.stopPropagation();
      }}
      className={
        isMessage
          ? "inline-block max-w-full"
          : isSingleImage
            ? "inline-block max-w-full"
            : isVideo
              ? "w-full min-w-75 sm:min-w-100"
              : "w-full"
      }
    >
      {content}
    </div>
  );
}
