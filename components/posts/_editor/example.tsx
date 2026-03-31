"use client";

/**
 * PostCreator Usage Example
 *
 * This file shows multiple usage patterns for the PostCreator component:
 * 1. Minimal usage (just drop it in)
 * 2. With custom mention/hashtag search
 * 3. Headless usage via usePostCreator hook
 * 4. Fully customized composite usage
 */

import { PostCreator } from "@/components/posts/_editor/post-creator";
import type { HashtagItem, MentionItem, PostCreatorSubmitData } from "@/components/posts/_editor/types";
import { useGetProfile } from "@/hooks/api";

// ─── 1. Minimal Usage ─────────────────────────────────────────────────────────

export function MinimalExample({
  showOptions = true,
  onSubmit,
  btnText = "Post",
  quotedPost,
  placeholder,
  className,
}: {
  showOptions?: boolean;
  onSubmit: (data: PostCreatorSubmitData) => void;
  btnText?: string;
  quotedPost?: React.ReactNode;
  placeholder?: string;
  className?: string;
}) {
  const { data: profileData } = useGetProfile();

  return (
    <PostCreator
      userName={profileData?.name || "Jane Doe"}
      username={profileData?.username || undefined}
      avatarUrl={
        profileData?.profile_picture ||
        "https://api.dicebear.com/8.x/avataaars/svg?seed=Jane"
      }
      onSubmit={(data) => {
        onSubmit(data);
      }}
      showOptions={showOptions}
      submitBtnText={btnText}
      quotedPost={quotedPost}
      className={className}
      placeholder={placeholder}
    />
  );
}

// ─── 2. Twitter-style with API search ─────────────────────────────────────────

async function searchUsers(query: string): Promise<MentionItem[]> {
  // Replace with real API call
  const res = await fetch(`/api/users/search?q=${encodeURIComponent(query)}`);
  return res.json();
}

async function searchHashtags(query: string): Promise<HashtagItem[]> {
  const res = await fetch(
    `/api/hashtags/search?q=${encodeURIComponent(query)}`,
  );
  return res.json();
}

// ─── 5. Full demo page ────────────────────────────────────────────────────────

export default function PostCreatorDemoPage() {
  return (
    <div className="min-h-svh bg-zinc-50 dark:bg-zinc-950 py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            PostCreator Component
          </h1>
          <p className="text-sm text-zinc-500">
            Universal social media post creator with TipTap editor
          </p>
        </div>
      </div>
    </div>
  );
}
