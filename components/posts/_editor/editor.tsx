"use client";
import { useGetProfile } from "@/hooks/api";
import React, { useCallback, useRef } from "react";
import { PostCreator } from "./post-creator";
import { HashtagItem, PostCreatorSubmitData } from "./types";
import { useQueryClient } from "@tanstack/react-query";
import { hashtagQueryKeys, fetchHashtags } from "@/hooks/api/hashtags/queries";
import { useDebounce } from "@/app/social/_components/hooks/useDebounceHook";

export function Editor({
  showOptions = true,
  showHeader = true,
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
  showHeader?: boolean;
}) {
  const { data: profileData } = useGetProfile();
  const queryClient = useQueryClient();
  const resolverRef = useRef<((items: HashtagItem[]) => void) | null>(null);

  const [, setDebouncedSearch] = useDebounce<string>("", 300);

  const handleHashtagSearch = useCallback(
    (query: string): Promise<HashtagItem[]> => {
      if (!query.trim()) return Promise.resolve([]);

      return new Promise((resolve) => {
        resolverRef.current = resolve;
        setDebouncedSearch(query, async (settled) => {
          if (!resolverRef.current) return;
          const r = resolverRef.current;
          resolverRef.current = null;
          try {
            const params = { search: settled, page: 1, length: 10 };
            const data = await queryClient.fetchQuery({
              queryKey: hashtagQueryKeys.search(params),
              queryFn: () => fetchHashtags(params),
            });
            r(data.data ?? []);
          } catch {
            r([]);
          }
        });
      });
    },
    [setDebouncedSearch, queryClient],
  );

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
      showHeader={showHeader}
      onHashtagSearch={handleHashtagSearch}
    />
  );
}

