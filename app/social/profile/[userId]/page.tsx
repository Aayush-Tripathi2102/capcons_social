import { Suspense } from "react";
import dynamic from "next/dynamic";

// import {
//   Profile,
//   ProfileCover,
//   ProfileAvatar,
//   ProfileActions,
//   ProfileIdentity,
//   ProfileBio,
//   ProfileStats,
//   ProfileTabs,
//   ProfileEditModal,
// } from "@/features/profile";
import { ProfileHeaderSkeleton } from "@/features/profile/skeletons";

interface ProfilePageProps {
  params: Promise<{ userId: string }>;
}
const Profile = dynamic(
  () => import("@/features/profile").then((m) => m.Profile),
  { loading: () => <ProfileHeaderSkeleton /> },
);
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
  { loading: () => <ProfileHeaderSkeleton /> },
);
const ProfileEditModal = dynamic(
  () => import("@/features/profile").then((m) => m.ProfileEditModal),
  { loading: () => <ProfileHeaderSkeleton /> },
);

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { userId } = await params;

  return (
    <Profile
      id={userId}
      type="user"
      className="flex flex-col gap-4 border-none!"
    >
      <Suspense fallback={<ProfileHeaderSkeleton />}>
        <ProfileCover />
        <div className="px-4">
          <div className="flex items-end relative justify-end">
            <ProfileAvatar className="absolute! bottom-5 left-0" />
            <ProfileActions />
          </div>
          <ProfileIdentity />
          <ProfileBio />
          {/* <ProfileMeta /> */}
          <ProfileStats />
          {/* <ProfileHighlights /> */}
        </div>
      </Suspense>

      <ProfileTabs />
      <ProfileEditModal />

      {/* Feed section managed by tabs but we provide the initial structure */}
    </Profile>
  );
}
