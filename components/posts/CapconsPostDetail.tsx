"use client";

import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  Heart,
  MessageCircle,
  Repeat2,
  Share,
  Bookmark,
  MoreHorizontal,
  Play,
  Pause,
  Volume2,
  VolumeX,
  FileText,
  File,
  Download,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Quote,
  BarChart2,
  MapPin,
  Link2,
  Music,
  AlertCircle,
  Clock,
  Eye,
  ChevronDown,
  Flag,
  UserMinus,
  BellOff,
  Copy,
  Upload,
  ThumbsUp,
  ThumbsDown,
  Smile,
  Image,
  ListOrdered,
  MapPinIcon,
  CalendarDays,
  X,
  Check,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import type {
  XPostProps,
  PostMediaType,
  MediaImage,
  MediaVideo,
  MediaAudio,
  MediaDoc,
  MediaLink,
  MediaPoll,
  MediaLocation,
  MediaEvent,
  BlogPost,
  ThreadItem,
  PollOption,
} from "@/components/posts/CapconsPost";

// ─────────────────────────────────────────────────────────────────────────────
// Reply type (a reply is essentially a mini post)
// ─────────────────────────────────────────────────────────────────────────────

export interface Reply {
  id: string;
  author: string;
  username: string;
  avatar: string;
  verified?: boolean;
  verifiedType?: "blue" | "gold" | "gray";
  content: string;
  time: string;
  likes: string;
  retweets?: string;
  replies?: string;
  /** Whether a thread of replies hangs below this reply */
  hasThread?: boolean;
  /** Sub-replies (one level deep, like X's "Show more replies") */
  subReplies?: Omit<Reply, "subReplies">[];
  /** Whether the post author replied here */
  isAuthorReply?: boolean;
  media?: XPostProps["data"]["media"];
  mediaType?: PostMediaType;
}

export type ReplySortOrder = "relevant" | "newest" | "liked";

export interface XPostDetailProps {
  /** The focal post data — same shape as XPostProps["data"] */
  post: XPostProps["data"];
  /** Replies to display */
  replies?: Reply[];
  /** Called when the back button is pressed */
  onBack?: () => void;
  /** Current user avatar letter (for the reply composer) */
  currentUserAvatar?: string;
  /** Optional class for the root container */
  className?: string;
  /** Whether to show inside a modal/drawer (adds fixed overlay) */
  modal?: boolean;
  /** Modal close handler */
  onClose?: () => void;
}

// ─────────────────────────────────────────────────────────────────────────────
// Shared verified badge
// ─────────────────────────────────────────────────────────────────────────────

function VerifiedBadge({ type = "blue" }: { type?: "blue" | "gold" | "gray" }) {
  const color =
    type === "gold" ? "#F4AF37" : type === "gray" ? "#8B98A5" : "#1D9BF0";
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill={color}>
      <path d="M22.5 12.5c0-1.58-.875-2.95-2.148-3.6.154-.435.238-.905.238-1.4 0-2.21-1.71-3.998-3.818-3.998-.47 0-.92.084-1.336.25C14.818 2.415 13.51 1.5 12 1.5s-2.816.917-3.437 2.25c-.415-.165-.866-.25-1.336-.25-2.11 0-3.818 1.79-3.818 4 0 .494.083.964.237 1.4-1.272.65-2.147 2.018-2.147 3.6 0 1.495.782 2.798 1.942 3.486-.02.17-.032.34-.032.514 0 2.21 1.708 4 3.818 4 .47 0 .92-.086 1.335-.25.62 1.334 1.926 2.25 3.437 2.25 1.512 0 2.818-.916 3.437-2.25.415.163.865.248 1.336.248 2.11 0 3.818-1.79 3.818-4 0-.174-.012-.344-.033-.513 1.158-.687 1.943-1.99 1.943-3.484zm-6.616-3.334l-4.334 6.5c-.145.217-.382.334-.625.334-.143 0-.288-.04-.416-.126l-.115-.094-2.415-2.415c-.293-.293-.293-.768 0-1.06s.768-.294 1.06 0l1.77 1.767 3.825-5.74c.23-.345.696-.436 1.04-.207.346.23.44.696.21 1.04z" />
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Shared stat number formatter
// ─────────────────────────────────────────────────────────────────────────────

function StatNumber({
  value,
  label,
  onClick,
  active,
  activeColor,
}: {
  value?: string;
  label: string;
  onClick?: () => void;
  active?: boolean;
  activeColor?: string;
}) {
  if (!value) return null;
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-1 hover:underline text-sm transition-colors group",
        active ? (activeColor ?? "text-foreground") : "text-foreground",
      )}
    >
      <span className="font-bold">{value}</span>
      <span className="text-muted-foreground">{label}</span>
    </button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Media blocks (inline — lightweight copies needed here too)
// ─────────────────────────────────────────────────────────────────────────────

function FocalImageBlock({ images }: { images: MediaImage[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const count = Math.min(images.length, 4);

  if (count === 1) {
    return (
      <div
        className="mt-3 rounded-2xl overflow-hidden border border-border cursor-zoom-in"
        onClick={() => setSelected(0)}
      >
        <img
          src={images[0].url}
          alt={images[0].alt ?? ""}
          className="w-full max-h-[500px] object-cover"
        />
      </div>
    );
  }

  return (
    <>
      <div
        className={`mt-3 grid grid-cols-2 gap-0.5 rounded-2xl overflow-hidden border border-border`}
      >
        {images.slice(0, count).map((img, i) => (
          <div
            key={i}
            onClick={() => setSelected(i)}
            className={cn(
              "relative cursor-zoom-in overflow-hidden bg-muted",
              count === 3 && i === 0 && "row-span-2",
            )}
            style={{ aspectRatio: count === 3 && i === 0 ? "auto" : "1/1" }}
          >
            <img
              src={img.url}
              alt={img.alt ?? ""}
              className="w-full h-full object-cover hover:opacity-90 transition-opacity"
            />
            {images.length > 4 && i === 3 && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-bold text-2xl">
                +{images.length - 4}
              </div>
            )}
          </div>
        ))}
      </div>
      {selected !== null && (
        <div
          className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center"
          onClick={() => setSelected(null)}
        >
          <button
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white"
            onClick={(e) => {
              e.stopPropagation();
              setSelected(Math.max(0, selected - 1));
            }}
          >
            <ChevronLeft className="h-8 w-8" />
          </button>
          <img
            src={images[selected].url}
            alt=""
            className="max-h-[90vh] max-w-[90vw] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white"
            onClick={(e) => {
              e.stopPropagation();
              setSelected(Math.min(images.length - 1, selected + 1));
            }}
          >
            <ChevronRight className="h-8 w-8" />
          </button>
          <div className="absolute bottom-4 text-white text-sm opacity-70">
            {selected + 1} / {images.length}
          </div>
        </div>
      )}
    </>
  );
}

function FocalVideoBlock({ video }: { video: MediaVideo }) {
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  const toggle = () => {
    if (!ref.current) return;
    if (playing) {
      ref.current.pause();
      setPlaying(false);
    } else {
      ref.current.play();
      setPlaying(true);
    }
  };
  return (
    <div className="mt-3 rounded-2xl overflow-hidden border border-border relative bg-black group">
      {video.url ? (
        <video
          ref={ref}
          src={video.url}
          poster={video.thumbnail}
          muted={muted}
          loop
          className="w-full max-h-[500px] object-contain"
          onClick={toggle}
        />
      ) : video.thumbnail ? (
        <img
          src={video.thumbnail}
          alt=""
          className="w-full max-h-[500px] object-cover"
        />
      ) : null}
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
        <button
          className="pointer-events-auto bg-black/60 text-white rounded-full p-3"
          onClick={toggle}
        >
          {playing ? (
            <Pause className="h-6 w-6" />
          ) : (
            <Play className="h-6 w-6 ml-0.5" />
          )}
        </button>
      </div>
      <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-3 py-2 bg-gradient-to-t from-black/60 to-transparent">
        <div className="flex items-center gap-2">
          {video.duration && (
            <span className="text-white text-xs">{video.duration}</span>
          )}
        </div>
        <button onClick={() => setMuted(!muted)} className="text-white">
          {muted ? (
            <VolumeX className="h-4 w-4" />
          ) : (
            <Volume2 className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  );
}

function FocalAudioBlock({ audio }: { audio: MediaAudio }) {
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const ref = useRef<HTMLAudioElement>(null);
  const toggle = () => {
    if (!ref.current) return;
    if (playing) {
      ref.current.pause();
      setPlaying(false);
    } else {
      ref.current.play();
      setPlaying(true);
    }
  };
  const waveform =
    audio.waveform ??
    Array.from(
      { length: 48 },
      (_, i) => 0.2 + 0.6 * Math.abs(Math.sin(i * 0.7)) * Math.random(),
    );
  return (
    <div className="mt-3 rounded-2xl border border-border bg-muted/40 p-4 flex items-center gap-4">
      {audio.url && (
        <audio
          ref={ref}
          src={audio.url}
          muted={muted}
          onTimeUpdate={() => {
            if (ref.current)
              setProgress(
                ref.current.currentTime / (ref.current.duration || 1),
              );
          }}
          onEnded={() => setPlaying(false)}
        />
      )}
      {audio.cover ? (
        <img
          src={audio.cover}
          alt=""
          className="h-14 w-14 rounded-xl object-cover shrink-0"
        />
      ) : (
        <div className="h-14 w-14 rounded-xl bg-foreground/10 flex items-center justify-center shrink-0">
          <Music className="h-6 w-6 text-foreground/60" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        {audio.title && (
          <p className="text-sm font-semibold truncate">{audio.title}</p>
        )}
        {audio.artist && (
          <p className="text-xs text-muted-foreground truncate">
            {audio.artist}
          </p>
        )}
        <div className="flex items-end gap-px mt-2 h-8">
          {waveform.map((amp, i) => (
            <div
              key={i}
              className="w-1 rounded-sm"
              style={{
                height: `${amp * 100}%`,
                background:
                  i / waveform.length <= progress
                    ? "hsl(var(--foreground))"
                    : "hsl(var(--muted-foreground) / 0.3)",
              }}
            />
          ))}
        </div>
      </div>
      <div className="flex flex-col items-center gap-1.5 shrink-0">
        <button
          onClick={toggle}
          className="h-10 w-10 rounded-full bg-foreground text-background flex items-center justify-center hover:opacity-80 transition-opacity"
        >
          {playing ? (
            <Pause className="h-5 w-5" />
          ) : (
            <Play className="h-5 w-5 ml-0.5" />
          )}
        </button>
        <button
          onClick={() => setMuted(!muted)}
          className="text-muted-foreground"
        >
          {muted ? (
            <VolumeX className="h-3.5 w-3.5" />
          ) : (
            <Volume2 className="h-3.5 w-3.5" />
          )}
        </button>
        {audio.duration && (
          <span className="text-xs text-muted-foreground">
            {audio.duration}
          </span>
        )}
      </div>
    </div>
  );
}

function FocalLinkBlock({ link }: { link: MediaLink }) {
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-3 rounded-2xl border border-border overflow-hidden flex flex-col hover:border-blue-400 transition-colors block"
    >
      {link.thumbnail && (
        <img
          src={link.thumbnail}
          alt=""
          className="w-full max-h-[220px] object-cover"
        />
      )}
      <div className="p-3">
        {link.domain && (
          <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
            <Link2 className="h-3 w-3" />
            {link.domain}
          </p>
        )}
        {link.title && (
          <p className="text-sm font-bold leading-snug line-clamp-2">
            {link.title}
          </p>
        )}
        {link.description && (
          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
            {link.description}
          </p>
        )}
      </div>
    </a>
  );
}

function FocalPollBlock({ poll }: { poll: MediaPoll }) {
  const [voted, setVoted] = useState(poll.voted ?? false);
  const [votedIdx, setVotedIdx] = useState<number | undefined>(
    poll.votedOption,
  );
  return (
    <div className="mt-3 space-y-2">
      {poll.options.map((opt, i) => {
        const isVoted = votedIdx === i;
        return (
          <button
            key={i}
            onClick={() => {
              if (!voted) {
                setVotedIdx(i);
                setVoted(true);
              }
            }}
            className="w-full text-left rounded-full border border-border overflow-hidden relative h-10 hover:border-blue-400 transition-colors"
          >
            {voted && (
              <div
                className={cn(
                  "absolute inset-0 rounded-full",
                  opt.winner ? "bg-primary/20" : "bg-muted",
                )}
                style={{ width: `${opt.percent}%` }}
              />
            )}
            <div className="absolute inset-0 flex items-center justify-between px-4">
              <span
                className={cn(
                  "text-sm font-medium",
                  isVoted && voted && "text-primary",
                )}
              >
                {opt.label}
              </span>
              {voted && (
                <span className="text-sm font-bold text-muted-foreground">
                  {opt.percent}%
                </span>
              )}
            </div>
          </button>
        );
      })}
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span>{poll.totalVotes} votes</span>
        {poll.endsIn && (
          <>
            <span>·</span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {poll.endsIn}
            </span>
          </>
        )}
      </div>
    </div>
  );
}

function FocalDocBlock({ doc }: { doc: MediaDoc }) {
  const iconMap: Record<string, typeof FileText> = {
    PDF: FileText,
    DOCX: FileText,
    DOC: FileText,
    XLSX: BarChart2,
    XLS: BarChart2,
    CSV: BarChart2,
  };
  const Icon = iconMap[doc.type?.toUpperCase() ?? ""] ?? File;
  return (
    <div className="mt-3 rounded-2xl border border-border bg-muted/30 flex overflow-hidden">
      {doc.preview ? (
        <img src={doc.preview} alt="" className="w-20 object-cover shrink-0" />
      ) : (
        <div className="w-20 flex items-center justify-center bg-muted shrink-0">
          <Icon className="h-8 w-8 text-muted-foreground" />
        </div>
      )}
      <div className="flex-1 p-3 min-w-0">
        <p className="text-sm font-medium truncate">{doc.name}</p>
        <div className="flex items-center gap-2 mt-0.5">
          {doc.type && (
            <span className="text-xs text-muted-foreground uppercase font-mono">
              {doc.type}
            </span>
          )}
          {doc.size && (
            <span className="text-xs text-muted-foreground">· {doc.size}</span>
          )}
          {doc.pages && (
            <span className="text-xs text-muted-foreground">
              · {doc.pages}p
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-col items-center justify-center gap-2 px-3">
        <a
          href={doc.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-muted-foreground hover:text-primary"
        >
          <Download className="h-4 w-4" />
        </a>
        <a
          href={doc.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-muted-foreground hover:text-primary"
        >
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
}

function FocalBlogBlock({ blog }: { blog: BlogPost }) {
  return (
    <a
      href={blog.url ?? "#"}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-3 rounded-2xl border border-border overflow-hidden block hover:border-blue-400 transition-colors"
    >
      {blog.cover && (
        <img src={blog.cover} alt="" className="w-full h-44 object-cover" />
      )}
      <div className="p-4">
        {blog.tags && (
          <div className="flex gap-1.5 flex-wrap mb-2">
            {blog.tags.map((t) => (
              <span
                key={t}
                className="text-xs px-2 py-0.5 bg-primary/10 text-primary rounded-full font-medium"
              >
                {t}
              </span>
            ))}
          </div>
        )}
        <p className="text-base font-bold leading-snug">{blog.title}</p>
        {blog.subtitle && (
          <p className="text-sm text-muted-foreground mt-0.5">
            {blog.subtitle}
          </p>
        )}
        {blog.excerpt && (
          <p className="text-sm text-muted-foreground mt-2 line-clamp-3">
            {blog.excerpt}
          </p>
        )}
        <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
          {blog.publishedAt && <span>{blog.publishedAt}</span>}
          {blog.readTime && (
            <>
              <span>·</span>
              <span className="flex items-center gap-1">
                <Eye className="h-3 w-3" />
                {blog.readTime} read
              </span>
            </>
          )}
        </div>
      </div>
    </a>
  );
}

function FocalLocationBlock({ location }: { location: MediaLocation }) {
  return (
    <div className="mt-3 rounded-2xl border border-border overflow-hidden">
      {location.mapImageUrl ? (
        <img
          src={location.mapImageUrl}
          alt="Map"
          className="w-full h-44 object-cover"
        />
      ) : (
        <div className="w-full h-44 bg-muted flex items-center justify-center">
          <MapPin className="h-10 w-10 text-muted-foreground" />
        </div>
      )}
      <div className="p-3">
        <p className="text-sm font-semibold flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5 text-red-500" />
          {location.name}
        </p>
        {location.address && (
          <p className="text-xs text-muted-foreground mt-0.5">
            {location.address}
          </p>
        )}
      </div>
    </div>
  );
}

function FocalEventBlock({ event }: { event: MediaEvent }) {
  return (
    <div className="mt-3 rounded-2xl border border-border overflow-hidden">
      {event.cover ? (
        <img src={event.cover} alt="" className="w-full h-36 object-cover" />
      ) : (
        <div className="w-full h-36 bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center">
          <span className="text-3xl">📅</span>
        </div>
      )}
      <div className="p-4">
        <p className="font-bold leading-snug">{event.title}</p>
        <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" />
          {event.date}
          {event.time && ` · ${event.time}`}
        </p>
        {event.location && (
          <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
            <MapPin className="h-3.5 w-3.5" />
            {event.location}
          </p>
        )}
        <div className="flex gap-4 mt-2">
          {event.going !== undefined && (
            <span className="text-sm text-muted-foreground">
              <strong className="text-foreground">{event.going}</strong> going
            </span>
          )}
          {event.interested !== undefined && (
            <span className="text-sm text-muted-foreground">
              <strong className="text-foreground">{event.interested}</strong>{" "}
              interested
            </span>
          )}
        </div>
        <button className="mt-3 w-full rounded-full border border-border py-2 font-medium text-sm hover:bg-muted transition-colors">
          View event
        </button>
      </div>
    </div>
  );
}

function FocalQuoteBlock({
  original,
}: {
  original: NonNullable<XPostProps["data"]["media"]>["originalPost"];
}) {
  if (!original) return null;
  return (
    <div className="mt-3 rounded-2xl border border-border p-3 border-l-2 border-l-blue-400">
      <div className="flex items-center gap-1.5 mb-1.5">
        <Quote className="h-3 w-3 text-blue-400 shrink-0" />
        {original.author && (
          <span className="text-xs font-bold">{original.author}</span>
        )}
        {original.username && (
          <span className="text-xs text-muted-foreground">
            @{original.username}
          </span>
        )}
      </div>
      {original.content && (
        <p className="text-xs whitespace-pre-wrap text-muted-foreground">
          {original.content}
        </p>
      )}
    </div>
  );
}

function FocalRepostBlock({
  original,
}: {
  original: NonNullable<XPostProps["data"]["media"]>["originalPost"];
}) {
  if (!original) return null;
  return (
    <div className="mt-3 rounded-2xl border border-border p-3">
      <div className="flex items-center gap-1.5 mb-2">
        {original.avatar && (
          <div className="h-5 w-5 rounded-full bg-foreground text-background flex items-center justify-center text-xs font-semibold shrink-0">
            {original.avatar}
          </div>
        )}
        {original.author && (
          <span className="text-xs font-bold">{original.author}</span>
        )}
        {original.username && (
          <span className="text-xs text-muted-foreground">
            @{original.username}
          </span>
        )}
      </div>
      {original.content && (
        <p className="text-xs whitespace-pre-wrap">{original.content}</p>
      )}
    </div>
  );
}

/** Dispatcher for focal post media */
function FocalMedia({
  media,
  mediaType,
}: {
  media: NonNullable<XPostProps["data"]["media"]>;
  mediaType?: PostMediaType;
}) {
  if (!media) return null;
  if (mediaType === "repost" && media.originalPost)
    return <FocalRepostBlock original={media.originalPost} />;
  if (mediaType === "quote" && media.originalPost)
    return <FocalQuoteBlock original={media.originalPost} />;
  if (media.images?.length) return <FocalImageBlock images={media.images} />;
  if (media.videos?.length) return <FocalVideoBlock video={media.videos[0]} />;
  if (media.audio) return <FocalAudioBlock audio={media.audio} />;
  if (media.doc) return <FocalDocBlock doc={media.doc} />;
  if (media.link) return <FocalLinkBlock link={media.link} />;
  if (media.poll) return <FocalPollBlock poll={media.poll} />;
  if (media.location) return <FocalLocationBlock location={media.location} />;
  if (media.event) return <FocalEventBlock event={media.event} />;
  if (media.blog) return <FocalBlogBlock blog={media.blog} />;
  return null;
}

// ─────────────────────────────────────────────────────────────────────────────
// Reaction bar button (icon + count + hover color)
// ─────────────────────────────────────────────────────────────────────────────

function ReactionBtn({
  icon: Icon,
  count,
  hoverColor,
  label,
  active,
  onClick,
}: {
  icon: React.ElementType;
  count?: string;
  hoverColor: string;
  label: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 transition-colors text-muted-foreground",
        hoverColor,
        active && "text-pink-500",
      )}
    >
      <span className="flex items-center justify-center h-8 w-8 rounded-full transition-colors hover:bg-current/10">
        <Icon className="h-4.5 w-4.5" />
      </span>
      {count && <span className="text-sm">{count}</span>}
    </button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Reply composer
// ─────────────────────────────────────────────────────────────────────────────

function ReplyComposer({
  currentUserAvatar,
  replyingTo,
}: {
  currentUserAvatar: string;
  replyingTo?: string;
}) {
  const [text, setText] = useState("");
  const [focused, setFocused] = useState(false);
  const MAX = 280;
  const remaining = MAX - text.length;
  const pct = Math.min((text.length / MAX) * 100, 100);
  const circleR = 10;
  const circleC = 2 * Math.PI * circleR;

  return (
    <div className="border-b border-border px-4 py-3">
      {replyingTo && (
        <p className="text-xs text-muted-foreground mb-2 ml-11">
          Replying to <span className="text-primary">{replyingTo}</span>
        </p>
      )}
      <div className="flex gap-3">
        {/* Current user avatar */}
        <div className="h-10 w-10 rounded-full bg-foreground text-background flex items-center justify-center font-semibold text-sm shrink-0">
          {currentUserAvatar}
        </div>
        <div className="flex-1 min-w-0">
          <textarea
            className="w-full bg-transparent resize-none outline-none placeholder:text-muted-foreground text-sm pt-2 min-h-[60px]"
            placeholder="Post your reply"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onFocus={() => setFocused(true)}
            maxLength={MAX + 10}
            rows={focused ? 3 : 1}
          />
          {/* Toolbar + post button */}
          {(focused || text.length > 0) && (
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-border">
              <div className="flex items-center gap-1 text-primary">
                <button className="h-8 w-8 rounded-full hover:bg-primary/10 flex items-center justify-center transition-colors">
                  <Image className="h-4 w-4" />
                </button>
                <button className="h-8 w-8 rounded-full hover:bg-primary/10 flex items-center justify-center transition-colors">
                  <ListOrdered className="h-4 w-4" />
                </button>
                <button className="h-8 w-8 rounded-full hover:bg-primary/10 flex items-center justify-center transition-colors">
                  <Smile className="h-4 w-4" />
                </button>
                <button className="h-8 w-8 rounded-full hover:bg-primary/10 flex items-center justify-center transition-colors">
                  <MapPinIcon className="h-4 w-4" />
                </button>
                <button className="h-8 w-8 rounded-full hover:bg-primary/10 flex items-center justify-center transition-colors">
                  <CalendarDays className="h-4 w-4" />
                </button>
              </div>
              <div className="flex items-center gap-3">
                {/* Char counter ring */}
                {text.length > 0 && (
                  <div className="relative h-6 w-6">
                    <svg className="h-6 w-6 -rotate-90" viewBox="0 0 24 24">
                      <circle
                        cx="12"
                        cy="12"
                        r={circleR}
                        fill="none"
                        stroke="hsl(var(--muted))"
                        strokeWidth="2"
                      />
                      <circle
                        cx="12"
                        cy="12"
                        r={circleR}
                        fill="none"
                        stroke={
                          remaining < 0
                            ? "#f4212e"
                            : remaining < 20
                              ? "#ffd400"
                              : "#1d9bf0"
                        }
                        strokeWidth="2"
                        strokeDasharray={circleC}
                        strokeDashoffset={circleC - (pct / 100) * circleC}
                        strokeLinecap="round"
                      />
                    </svg>
                    {remaining < 20 && (
                      <span
                        className={cn(
                          "absolute inset-0 flex items-center justify-center text-[9px] font-bold",
                          remaining < 0
                            ? "text-red-500"
                            : "text-muted-foreground",
                        )}
                      >
                        {remaining}
                      </span>
                    )}
                  </div>
                )}
                <button
                  disabled={text.trim().length === 0 || remaining < 0}
                  className="rounded-full bg-primary text-white text-sm font-bold px-4 py-1.5 hover:bg-blue-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  onClick={() => setText("")}
                >
                  Reply
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Individual reply row
// ─────────────────────────────────────────────────────────────────────────────

function ReplyRow({
  reply,
  showThread,
}: {
  reply: Reply;
  showThread?: boolean;
}) {
  const [liked, setLiked] = useState(false);
  const [showSubs, setShowSubs] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="relative">
      <div className="px-4 py-3 hover:bg-muted/20 transition-colors cursor-pointer">
        {reply.isAuthorReply && (
          <div className="flex items-center gap-1 mb-1 ml-13">
            <span className="text-xs text-primary font-medium">Author</span>
          </div>
        )}
        <div className="flex gap-3">
          {/* Avatar + thread line */}
          <div className="flex flex-col items-center shrink-0">
            <div className="h-10 w-10 rounded-full bg-foreground text-background flex items-center justify-center font-semibold text-sm">
              {reply.avatar}
            </div>
            {(showThread ||
              (reply.subReplies && reply.subReplies.length > 0)) && (
              <div className="w-0.5 flex-1 bg-border mt-1 min-h-[20px]" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 flex-wrap">
                <span className="font-bold text-sm">{reply.author}</span>
                {reply.verified && <VerifiedBadge type={reply.verifiedType} />}
                <span className="text-muted-foreground text-sm">
                  @{reply.username}
                </span>
                <span className="text-muted-foreground text-sm">
                  · {reply.time}
                </span>
              </div>
              {/* Context menu */}
              <div className="relative">
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="h-7 w-7 rounded-full flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </button>
                {menuOpen && (
                  <div className="absolute right-0 top-8 z-20 w-52 rounded-2xl border border-border bg-card shadow-xl py-2">
                    {[
                      { icon: UserMinus, label: `Unfollow @${reply.username}` },
                      { icon: BellOff, label: "Mute notifications" },
                      { icon: Flag, label: "Report post" },
                      { icon: Copy, label: "Copy link" },
                    ].map(({ icon: Icon, label }) => (
                      <button
                        key={label}
                        onClick={() => setMenuOpen(false)}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-muted transition-colors text-left"
                      >
                        <Icon className="h-4 w-4 text-muted-foreground" />{" "}
                        {label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Content */}
            <p className="text-sm mt-0.5 whitespace-pre-wrap">
              {reply.content}
            </p>

            {/* Engagement row */}
            <div className="flex items-center gap-4 mt-2 text-muted-foreground">
              <button className="flex items-center gap-1.5 hover:text-primary transition-colors text-xs">
                <MessageCircle className="h-4 w-4" />
                {reply.replies && <span>{reply.replies}</span>}
              </button>
              <button className="flex items-center gap-1.5 hover:text-green-500 transition-colors text-xs">
                <Repeat2 className="h-4 w-4" />
                {reply.retweets && <span>{reply.retweets}</span>}
              </button>
              <button
                onClick={() => setLiked(!liked)}
                className={cn(
                  "flex items-center gap-1.5 transition-colors text-xs",
                  liked ? "text-pink-500" : "hover:text-pink-500",
                )}
              >
                <Heart className={cn("h-4 w-4", liked && "fill-current")} />
                <span>{reply.likes}</span>
              </button>
              <button className="flex items-center gap-1.5 hover:text-primary transition-colors text-xs">
                <Bookmark className="h-4 w-4" />
              </button>
              <button className="flex items-center gap-1.5 hover:text-primary transition-colors text-xs">
                <Upload className="h-4 w-4" />
              </button>
            </div>

            {/* "Show replies" expander */}
            {reply.subReplies && reply.subReplies.length > 0 && !showSubs && (
              <button
                onClick={() => setShowSubs(true)}
                className="mt-2 text-primary text-xs font-medium hover:underline flex items-center gap-1"
              >
                Show {reply.subReplies.length}{" "}
                {reply.subReplies.length === 1 ? "reply" : "replies"}
                <ChevronDown className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Sub-replies */}
      {showSubs &&
        reply.subReplies?.map((sub) => (
          <div
            key={sub.id}
            className="pl-14 pr-4 py-2 border-l-2 border-border ml-7 hover:bg-muted/20 transition-colors cursor-pointer"
          >
            <div className="flex gap-2">
              <div className="h-8 w-8 rounded-full bg-foreground text-background flex items-center justify-center font-semibold text-xs shrink-0">
                {sub.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <span className="font-bold text-xs">{sub.author}</span>
                  <span className="text-muted-foreground text-xs">
                    @{sub.username} · {sub.time}
                  </span>
                </div>
                <p className="text-xs mt-0.5 whitespace-pre-wrap">
                  {sub.content}
                </p>
                <div className="flex items-center gap-3 mt-1.5 text-muted-foreground">
                  <span className="text-xs flex items-center gap-1 hover:text-primary cursor-pointer">
                    <MessageCircle className="h-3 w-3" />
                  </span>
                  <span className="text-xs flex items-center gap-1 hover:text-green-500 cursor-pointer">
                    <Repeat2 className="h-3 w-3" />
                  </span>
                  <span className="text-xs flex items-center gap-1 hover:text-pink-500 cursor-pointer">
                    <Heart className="h-3 w-3" />
                    {sub.likes}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Focal post (the "big" expanded post at the top of the detail view)
// ─────────────────────────────────────────────────────────────────────────────

function FocalPost({ post }: { post: XPostProps["data"] }) {
  const [liked, setLiked] = useState(false);
  const [retweeted, setRetweeted] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [sensitiveRevealed, setSensitiveRevealed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const {
    author,
    username,
    avatar,
    content,
    time,
    likes,
    retweets,
    replies,
    views,
    bookmarks,
    verified,
    verifiedType = "blue",
    mediaType,
    media,
    pinned,
    promoted,
    sensitive,
    labels,
    replyTo,
  } = post;

  return (
    <article className="px-4 pt-3 pb-0">
      {/* Pinned / Promoted / Repost banner */}
      {pinned && (
        <p className="text-xs text-muted-foreground flex items-center gap-1 mb-2">
          <span>📌</span> Pinned post
        </p>
      )}
      {promoted && (
        <p className="text-xs text-muted-foreground mb-2">✦ Promoted</p>
      )}
      {mediaType === "repost" && (
        <p className="text-xs text-muted-foreground flex items-center gap-1 mb-2">
          <Repeat2 className="h-3 w-3" />
          {author} reposted
        </p>
      )}

      {/* Author row */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          {avatar && (
            <div className="h-11 w-11 rounded-full bg-foreground text-background flex items-center justify-center font-semibold shrink-0">
              {avatar}
            </div>
          )}
          <div>
            <div className="flex items-center gap-1">
              {author && (
                <span className="font-bold text-base leading-tight">
                  {author}
                </span>
              )}
              {verified && <VerifiedBadge type={verifiedType} />}
            </div>
            {username && (
              <p className="text-muted-foreground text-sm">@{username}</p>
            )}
          </div>
        </div>
        {/* Follow + more menu */}
        <div className="flex items-center gap-2">
          <button className="rounded-full bg-foreground text-background text-sm font-bold px-4 py-1.5 hover:opacity-80 transition-opacity">
            Follow
          </button>
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="h-8 w-8 rounded-full flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
            >
              <MoreHorizontal className="h-5 w-5" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-9 z-20 w-56 rounded-2xl border border-border bg-card shadow-xl py-2">
                {[
                  {
                    icon: UserMinus,
                    label: `Unfollow @${username}`,
                    danger: false,
                  },
                  { icon: BellOff, label: "Mute notifications", danger: false },
                  { icon: Flag, label: "Report post", danger: true },
                  { icon: Copy, label: "Copy link to post", danger: false },
                ].map(({ icon: Icon, label, danger }) => (
                  <button
                    key={label}
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-muted transition-colors text-left",
                      danger && "text-red-500",
                    )}
                  >
                    <Icon className="h-4 w-4" /> {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reply context */}
      {replyTo && (
        <p className="text-sm text-muted-foreground mt-1">
          Replying to <span className="text-primary">{replyTo}</span>
        </p>
      )}

      {/* Labels */}
      {labels && labels.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {labels.map((l) => (
            <span
              key={l}
              className="text-xs px-2 py-0.5 rounded-full border border-border text-muted-foreground"
            >
              {l}
            </span>
          ))}
        </div>
      )}

      {/* Content — larger text on detail page */}
      {content && (
        <p className="text-xl mt-3 whitespace-pre-wrap leading-snug">
          {content}
        </p>
      )}

      {/* Media */}
      {media &&
        (sensitive && !sensitiveRevealed ? (
          <div
            className="mt-3 rounded-2xl border border-border bg-muted/40 flex flex-col items-center justify-center gap-2 py-12 cursor-pointer"
            onClick={() => setSensitiveRevealed(true)}
          >
            <AlertCircle className="h-6 w-6 text-muted-foreground" />
            <p className="text-xs text-muted-foreground font-medium">
              Sensitive content — tap to reveal
            </p>
          </div>
        ) : (
          <FocalMedia media={media} mediaType={mediaType} />
        ))}

      {/* Timestamp + source */}
      {time && (
        <div className="flex items-center gap-2 mt-4 text-muted-foreground text-sm border-t border-border pt-3">
          <span>{time}</span>
          {views && (
            <>
              <span>·</span>
              <span className="font-bold text-foreground">{views}</span>
              <span>Views</span>
            </>
          )}
        </div>
      )}

      {/* Stats row (reposts · quotes · likes · bookmarks) */}
      {(retweets || likes || bookmarks || replies) && (
        <div className="flex items-center gap-4 py-3 border-t border-border mt-0 flex-wrap">
          <StatNumber value={retweets} label="Reposts" />
          <StatNumber value={replies} label="Replies" />
          <StatNumber value={likes} label="Likes" />
          {bookmarks && <StatNumber value={bookmarks} label="Bookmarks" />}
        </div>
      )}

      {/* Action bar */}
      <div className="flex items-center justify-between py-2 border-t border-border">
        <ReactionBtn
          icon={MessageCircle}
          hoverColor="hover:text-primary"
          label="Reply"
          count={undefined}
        />
        <ReactionBtn
          icon={Repeat2}
          hoverColor="hover:text-green-500"
          label="Repost"
          active={retweeted}
          onClick={() => setRetweeted(!retweeted)}
        />
        <ReactionBtn
          icon={Heart}
          hoverColor="hover:text-pink-500"
          label="Like"
          active={liked}
          onClick={() => setLiked(!liked)}
        />
        <ReactionBtn
          icon={Bookmark}
          hoverColor="hover:text-primary"
          label="Bookmark"
          active={bookmarked}
          onClick={() => setBookmarked(!bookmarked)}
        />
        <ReactionBtn
          icon={Upload}
          hoverColor="hover:text-primary"
          label="Share"
        />
      </div>
    </article>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Reply sort tabs
// ─────────────────────────────────────────────────────────────────────────────

const SORT_OPTIONS: { key: ReplySortOrder; label: string }[] = [
  { key: "relevant", label: "Top" },
  { key: "newest", label: "Latest" },
  { key: "liked", label: "Most liked" },
];

function ReplySortBar({
  sort,
  onChange,
}: {
  sort: ReplySortOrder;
  onChange: (s: ReplySortOrder) => void;
}) {
  return (
    <div className="flex items-center border-b border-border sticky top-[53px] z-10 bg-card/95 backdrop-blur-sm">
      {SORT_OPTIONS.map((opt) => (
        <button
          key={opt.key}
          onClick={() => onChange(opt.key)}
          className={cn(
            "flex-1 py-3 text-sm font-medium transition-colors relative",
            sort === opt.key
              ? "text-foreground"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/30",
          )}
        >
          {opt.label}
          {sort === opt.key && (
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-1 rounded-full bg-primary" />
          )}
        </button>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main XPostDetail component
// ─────────────────────────────────────────────────────────────────────────────

/**
 * XPostDetail — the full post detail / permalink page, modeled exactly after
 * X (Twitter)'s post detail UI.
 *
 * Sections (top → bottom):
 * 1. Sticky header (back button + "Post" title)
 * 2. Focal post (larger text, full timestamp, stats bar, action bar)
 * 3. Reply composer (with toolbar + char counter)
 * 4. Reply sort tabs (Top / Latest / Most liked)
 * 5. Replies list (with sub-reply expansion, author badge, context menus)
 *
 * Usage — as a page:
 * ```tsx
 * <XPostDetail post={myPost} replies={myReplies} onBack={() => router.back()} />
 * ```
 *
 * Usage — as a modal/drawer:
 * ```tsx
 * <XPostDetail post={myPost} replies={myReplies} modal onClose={() => setOpen(false)} />
 * ```
 */
export function XPostDetail({
  post,
  replies = [],
  onBack,
  currentUserAvatar = "U",
  className,
  modal = false,
  onClose,
}: XPostDetailProps) {
  const [sort, setSort] = useState<ReplySortOrder>("relevant");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Sort replies
  const sorted = [...replies].sort((a, b) => {
    if (sort === "newest") return 0; // would sort by date in real app
    if (sort === "liked") {
      const aLikes = parseInt(a.likes.replace(/[^\d]/g, "")) || 0;
      const bLikes = parseInt(b.likes.replace(/[^\d]/g, "")) || 0;
      return bLikes - aLikes;
    }
    return 0; // "relevant" = server order
  });

  const inner = (
    <div
      ref={scrollRef}
      className={cn(
        "flex flex-col bg-card text-foreground",
        modal ? "h-full overflow-y-auto" : "min-h-screen",
        className,
      )}
    >
      {/* ── Sticky header ─────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-20 flex items-center gap-4 px-4 h-[53px] bg-card/95 backdrop-blur-sm border-b border-border">
        <button
          onClick={onBack ?? onClose}
          className="h-9 w-9 rounded-full flex items-center justify-center hover:bg-muted transition-colors -ml-2"
          aria-label="Go back"
        >
          {modal ? (
            <X className="h-5 w-5" />
          ) : (
            <ArrowLeft className="h-5 w-5" />
          )}
        </button>
        <div>
          <h1 className="font-bold text-lg leading-tight">Post</h1>
        </div>
      </header>

      {/* ── Focal post ────────────────────────────────────────────────────── */}
      <FocalPost post={post} />

      {/* ── Reply composer ────────────────────────────────────────────────── */}
      <ReplyComposer
        currentUserAvatar={currentUserAvatar}
        replyingTo={post.username ? `@${post.username}` : undefined}
      />

      {/* ── Sort tabs ─────────────────────────────────────────────────────── */}
      {replies.length > 0 && <ReplySortBar sort={sort} onChange={setSort} />}

      {/* ── Replies list ──────────────────────────────────────────────────── */}
      {sorted.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-2">
          <MessageCircle className="h-10 w-10 opacity-30" />
          <p className="text-sm">No replies yet. Start the conversation.</p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {sorted.map((reply, i) => (
            <ReplyRow
              key={reply.id}
              reply={reply}
              showThread={i < sorted.length - 1 && !!reply.hasThread}
            />
          ))}
        </div>
      )}

      {/* Bottom padding */}
      <div className="h-16" />
    </div>
  );

  if (!modal) return inner;

  // Modal / drawer variant — rendered as a fixed overlay
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-8 sm:items-center">
      <div
        className="relative w-full sm:max-w-[600px] sm:max-h-[90vh] h-full sm:h-auto sm:rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {inner}
      </div>
    </div>
  );
}
