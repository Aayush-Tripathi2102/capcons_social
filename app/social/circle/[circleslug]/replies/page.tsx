import dynamic from "next/dynamic";
import { ProfileFeedSkeleton } from "@/features/profile/skeletons";

const ProfileFeed = dynamic(
  () => import("@/features/profile").then((m) => m.ProfileFeed),
  { loading: () => <ProfileFeedSkeleton /> },
);

export default async function CircleRepliesPage() {
  return (
    <div className="mt-0">
      <ProfileFeed mode="replies" />
    </div>
  );
}
