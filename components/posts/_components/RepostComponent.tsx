"use client";
import { useMemo } from "react";
import { useGetPostById } from "@/hooks/api/feed/queries";
import CapconsPost from "@/components/feed/CapconsPost";

export function RepostComponent({
  resharePid,
  isRepostContent,
  redirectPostId,
}: {
  resharePid: string;
  isRepostContent?: boolean;
  redirectPostId?: string;
}) {
  const { data: original } = useGetPostById({
    id: resharePid,
    enabled: !!resharePid,
  });

  const flattenedOriginal = useMemo(() => {
    if (!original) return null;

    return {
      ...original,
      isRetweeted: false,
      resharePid: undefined,
    };
  }, [original]);

  if (!original) return null;
  return (
    <CapconsPost
      isRepostContent={isRepostContent}
      data={flattenedOriginal ?? original}
      className="border! m-1 mt-2 rounded-xl"
      showRetweetCount={false}
      sections={{ repost: false }}
      engagementButtons={{
        reply: false,
        repost: false,
        like: false,
        share: false,
        views: false,
        bookmark: false,
      }}
      disableInteractions={true}
      redirectPostId={redirectPostId}
    />
  );
}
