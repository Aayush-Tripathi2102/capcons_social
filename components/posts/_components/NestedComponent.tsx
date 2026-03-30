import { XPostProps, PostMediaType, PollOption } from "./type";
import { AudioComponent } from "./AudioComponent";
import { BlogComponent } from "./BlogComponent";
import { DocComponent } from "./DocumentComponent";
import { EventComponent } from "./EventComponent";
import { LinkComponent } from "./LinkComponent";
import { LocationComponent } from "./LocationComponent";
import { PollComponent } from "./PollComponent";
import { ThreadComponent } from "./ThreadComponent";
// import { VideoComponent } from "./VideoComponent";
// import { ImageComponent } from "@/components/common/Images/ImageComponent";
import { VideoComponent } from "@/components/common/Videso/VideoComponent";
import { ImageComponent } from "./ImageComponent";

export function NestedMedia({
  media,
  mediaType,
  postId,
  isVoted,
  votedOptionId,
  options,
  totalVotes,
}: {
  media: NonNullable<XPostProps["data"]["media"]>;
  mediaType?: PostMediaType;
  postId?: string;
  isVoted?: boolean;
  options?: PollOption[];
  votedOptionId?: string | null;
  totalVotes?: number;
}) {
  if (!media) return null;

  if (media.images?.length) return <ImageComponent images={media.images} />;
  if (media.videos?.length) return <VideoComponent videos={media.videos} />;
  if (media.audio) return <AudioComponent audio={media.audio} />;
  if (media.doc) return <DocComponent doc={media.doc} />;
  if (media.link) return <LinkComponent link={media.link} />;
  if (media.poll) return <PollComponent {...media.poll} postId={postId} isVoted={isVoted} votedOptionId={votedOptionId} options={options ?? []} totalVotes={totalVotes}/>;
  if (media.location) return <LocationComponent location={media.location} />;
  if (media.event) return <EventComponent event={media.event} />;
  if (media.blog) return <BlogComponent blog={media.blog} />;
  if (media.thread) return <ThreadComponent thread={media.thread} />;
  return null;
}
