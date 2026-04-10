import dynamic from "next/dynamic";
import { ProfileFeedSkeleton } from "@/features/profile/skeletons";

const ProfilePinned = dynamic(
  () => import("@/features/profile").then((m) => m.ProfilePinned),
  { loading: () => <ProfileFeedSkeleton /> },
);

export default async function CircleProfilePage() {
  return (
    <div className="mt-0">
      <ProfilePinned />
    </div>
  );
}
