import dynamic from "next/dynamic";
import { ProfileFeedSkeleton } from "@/features/profile/skeletons";

const ProfileMedia = dynamic(
  () => import("@/features/profile").then((m) => m.ProfileMedia),
  { loading: () => <ProfileFeedSkeleton /> },
);

export default async function CircleMediaPage() {
  return (
    <div className="mt-0">
      <ProfileMedia />
    </div>
  );
}
