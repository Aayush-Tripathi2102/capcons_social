"use client";

import { useRouter } from "next/navigation";
import { XPostDetail } from "./CapconsPostDetail";
import type { XPostProps, Reply } from "./_components/type";

interface PostDetailClientProps {
  post: XPostProps["data"];
  replies: Reply[];
  postIndex: number;
}

/**
 * Thin client wrapper so the Server Component (page.tsx) can pass data
 * down while this component handles client-side router navigation.
 */
export default function PostDetailClient({
  post,
  replies,
  postIndex,
}: PostDetailClientProps) {
  const router = useRouter();

  return (
    <XPostDetail
      post={post}
      replies={replies}
      onBack={() => router.back()}
      currentUserAvatar="Y" // replace with real auth user avatar
    />
  );
}
