// Main component
export { PostCreator } from "./post-creator";

// Sub-components (for composition)
export { PollBuilder } from "./poll-builder";
export { MediaGrid } from "./media-grid";
export { EmojiPicker } from "./emoji-picker";
export { MentionList } from "./mention-list";
export { HashtagList } from "./hashtag-list";

// Hook (for headless usage)
export { usePostCreator } from "./use-post-creator";

// Extensions
export { HashtagExtension } from "./hashtag";

// Types
export type {
  PostCreatorProps,
  PostCreatorSubmitData,
  PostCreatorState,
  PostAudience,
  MediaAttachment,
  MediaType,
  Poll,
  PollOption,
  PollDuration,
  MentionItem,
  HashtagItem,
} from "./types";

export { PLATFORM_CONFIG, POLL_DURATION_LABELS } from "./types";
