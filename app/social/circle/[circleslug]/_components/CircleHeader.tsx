"use client";
import { VerificationBadge } from "@/components/feed/components/VerificationBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetProfileAccordingToType } from "@/hooks/api/circles/queries";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

function CircleProfileData({
  username,
  type,
}: {
  username: string;
  type: "circle" | "user";
}) {
  const { data: userData, isLoading } = useGetProfileAccordingToType({
    id: username,
    type: type,
    enabled: !!username,
  });

  if (isLoading) {
    return <Skeleton className="w-full h-37.5 sm:h-50" />;
  }

  return (
    <>
      <span className="flex items-center gap-1">
        <h1 className="text-sm font-medium">{userData?.name}</h1>
        <VerificationBadge />
      </span>
      <p className="text-xs! text-muted-foreground">@{userData?.slug}</p>
    </>
  );
}

export default function CircleHeader({
  username,
  type,
}: {
  username?: string;
  type: "circle" | "user";
}) {
  const router = useRouter();

  return (
    <div className="sticky top-0 z-12  border-b  border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 ">
      <div className="flex items-center justify-start border-t h-12 gap-4 px-4 py-3">
        <ArrowLeft
          className="size-5 cursor-pointer text-muted-foreground hover:text-foreground transition-colors"
          onClick={() => router.back()}
        />
        {username && (
          <div>
            <CircleProfileData username={username} type={type} />
          </div>
        )}
        {!username && <div className="text-sm font-medium">Go back</div>}
      </div>
    </div>
  );
}
