export type PostMediaType =
  | "image"
  | "gallery"
  | "video"
  | "videos"
  | "audio"
  | "doc"
  | "link"
  | "poll"
  | "location"
  | "event"
  | "blog"
  | "thread"
  | "repost"
  | "quote"
  | "article";

export interface MediaImage {
  url: string;
  alt?: string;
  width?: number;
  height?: number;
}

export interface MediaVideo {
  url: string;
  thumbnail?: string;
  duration?: string; // e.g. "1:23"
  title?: string;
  caption?: string;
}

export interface MediaAudio {
  url: string;
  title?: string;
  artist?: string;
  duration?: string;
  cover?: string;
  waveform?: number[]; // 0–1 amplitude values for waveform visualization
}

export interface MediaDoc {
  url: string;
  name: string;
  type?: string; // e.g. "PDF", "DOCX", "XLSX"
  size?: string; // e.g. "2.4 MB"
  pages?: number;
  preview?: string; // thumbnail image URL
}

export interface MediaLink {
  url: string;
  title?: string;
  description?: string;
  thumbnail?: string;
  domain?: string;
}

export type PollOption = {
  id: string;
  name: string;
  votes: number;
};

export interface MediaPoll {
  options: PollOption[];
  showPercentage?: boolean;
  allowRevote?: boolean;
  className?: string;
  endsIn?: string;
  isVoted?: boolean;
  votedOptionId?: string | null;
  postId?: string;
  totalVotes?: number;
}

export interface MediaLocation {
  name: string;
  address?: string;
  lat?: number;
  lng?: number;
  mapImageUrl?: string;
}

export interface MediaEvent {
  title: string;
  date: string;
  time?: string;
  location?: string;
  cover?: string;
  going?: number;
  interested?: number;
}

export interface BlogPost {
  title: string;
  subtitle?: string;
  cover?: string;
  readTime?: string;
  tags?: string[];
  excerpt?: string;
  url?: string;
  publishedAt?: string;
}

export interface ThreadItem {
  content: string;
  media?: XPostProps["data"]["media"];
  likes?: string;
  retweets?: string;
  replies?: string;
}

export interface XPostProps {
  data: {
    id?: string;
    sourceType?: string;
    resharePid?: string;
    isLiked?: boolean;
    isBookmarked?: boolean;
    authorId?: string;
    isPoll?: boolean;
    isVoted?: boolean;
    voteOptionId?: string;
    mentions?: string[];
    author?: string;
    username?: string;
    avatar?: string;
    content?: string;
    time?: string;
    likes?: string;
    retweets?: string;
    replies?: string;
    views?: string;
    isRetweeted?: boolean;
    verified?: boolean;
    /** Badge color/label for special accounts: "gold", "gray", "blue" */
    verifiedType?: "blue" | "gold" | "gray";
    /** Post media type — drives which media block renders */
    mediaType?: PostMediaType;
    /** Flexible media payload */
    media?: {
      // image / gallery
      images?: MediaImage[];
      // video / videos
      videos?: MediaVideo[];
      // audio
      audio?: MediaAudio;
      // doc
      doc?: MediaDoc;
      // link preview
      link?: MediaLink;
      // poll
      poll?: MediaPoll;
      // location
      location?: MediaLocation;
      // event
      event?: MediaEvent;
      // blog / article
      blog?: BlogPost;
      // thread
      thread?: ThreadItem[];
      // repost / quote — holds the original post data
      originalPost?: Omit<XPostProps["data"], "media"> & {
        media?: XPostProps["data"]["media"];
      };
    };
    /** Pinned post indicator */
    pinned?: boolean;
    /** Whether this is a sponsored / promoted post */
    promoted?: boolean;
    /** Sensitive content warning */
    sensitive?: boolean;
    /** Labels/tags attached to the post */
    labels?: string[];
    /** Reply-to context line, e.g. "Replying to @user" */
    replyTo?: string;
    /** Bookmarks count */
    bookmarks?: string;
    object_links?: string[];
  };
}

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
