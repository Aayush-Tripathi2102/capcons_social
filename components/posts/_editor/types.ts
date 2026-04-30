export type PostAudience = "everyone" | "followers" | "mentioned" | "circle";

export type MediaType = "image" | "video" | "gif";

export interface MediaAttachment {
  id: string;
  type: MediaType;
  url: string;
  file?: File;
  previewUrl: string;
  name: string;
  size?: number;
  isUploading?: boolean;
}

export interface PollOption {
  id: string;
  text: string;
}

export interface Poll {
  options: PollOption[];
  duration: PollDuration;
}

export type PollDuration = "1h" | "6h" | "12h" | "1d" | "3d" | "7d";


export interface MentionItem {
  id: string;
  label: string;
  avatar?: string;
  username: string;
}

export interface HashtagItem {
  tags: string;
  total?: number;
  /** Mapped from `tags` for tiptap node attrs */
  id?: string;
  /** Mapped from `tags` for tiptap node attrs */
  label?: string;
}

export interface PostCreatorState {
  content: string;
  audience: PostAudience;
  media: MediaAttachment[];
  poll: Poll | null;
  isScheduled: boolean;
  scheduledAt: Date | null;
  isPollOpen: boolean;
  isEmojiOpen: boolean;
  isGifOpen: boolean;
  isPreviewOpen: boolean;
}

export interface PostCreatorSubmitData {
  content: string;
  htmlContent: string;
  audience: PostAudience;
  media: MediaAttachment[];
  poll: Poll | null;
  scheduledAt: Date | null;
  mentions: string[];
  hashtags: string[];
}

export interface PostCreatorProps {
  placeholder?: string;
  maxLength?: number;
  initialContent?: string;
  avatarUrl?: string;
  userName?: string;
  username?: string;
  onSubmit?: (data: PostCreatorSubmitData) => void | Promise<void>;
  onCancel?: () => void;
  onMentionSearch?: (query: string) => Promise<MentionItem[]>;
  onHashtagSearch?: (query: string) => Promise<HashtagItem[]>;
  disabled?: boolean;
  className?: string;
  showOptions?: boolean;
  showHeader?: boolean;
  submitBtnText?: string;
  quotedPost?: React.ReactNode;
}

export const PLATFORM_CONFIG = {
     label: "X / Twitter",
    maxLength: 280,
    color: "#000000",
    supportsPolls: true,
    supportsGifs: true,
    supportsSchedule: true,
}

export const POLL_DURATION_LABELS: Record<PollDuration, string> = {
  "1h": "1 hour",
  "6h": "6 hours",
  "12h": "12 hours",
  "1d": "1 day",
  "3d": "3 days",
  "7d": "7 days",
};
