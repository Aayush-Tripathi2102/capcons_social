import dynamic from "next/dynamic";
import { ProfileHeaderSkeleton } from "@/features/profile/skeletons";
import ProfileTabLoader from "./_components/ProfileTabLoader";
import { Profile } from "@/features/profile";

interface ProfilePageProps {
  params: Promise<{ userslug: string }>;
}

const ProfileCover = dynamic(
  () => import("@/features/profile").then((m) => m.ProfileCover),
  { loading: () => <ProfileHeaderSkeleton /> },
);
const ProfileAvatar = dynamic(
  () => import("@/features/profile").then((m) => m.ProfileAvatar),
  { loading: () => <ProfileHeaderSkeleton /> },
);
const ProfileActions = dynamic(
  () => import("@/features/profile").then((m) => m.ProfileActions),
  { loading: () => <ProfileHeaderSkeleton /> },
);
const ProfileIdentity = dynamic(
  () => import("@/features/profile").then((m) => m.ProfileIdentity),
  { loading: () => <ProfileHeaderSkeleton /> },
);
const ProfileBio = dynamic(
  () => import("@/features/profile").then((m) => m.ProfileBio),
  { loading: () => <ProfileHeaderSkeleton /> },
);
const ProfileStats = dynamic(
  () => import("@/features/profile").then((m) => m.ProfileStats),
  { loading: () => <ProfileHeaderSkeleton /> },
);
const ProfileTabs = dynamic(
  () => import("@/features/profile").then((m) => m.ProfileTabs),
  { loading: () => <ProfileTabLoader /> },
);
const ProfileEditModal = dynamic(
  () => import("@/features/profile").then((m) => m.ProfileEditModal),
  { loading: () => <ProfileHeaderSkeleton /> },
);

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { userslug } = await params;

  return (
    <Profile
      id={userslug}
      type="user"
      className="flex flex-col gap-4 border-none!"
    >
        <ProfileCover />
        <div className="px-4">
          <div className="flex items-end relative justify-end sm:mb-4">
            <ProfileAvatar className="absolute! sm:-bottom-2 bottom-3 left-0" />
            <ProfileActions />
          </div>
          <ProfileIdentity />
          <ProfileBio />
          {/* <ProfileMeta /> */}
          <ProfileStats />
          {/* <ProfileHighlights /> */}
        </div>

      <ProfileTabs />
      <ProfileEditModal />

      {/* Feed section managed by tabs but we provide the initial structure */}
    </Profile>
  );
}
