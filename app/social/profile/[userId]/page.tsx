import { Suspense } from "react";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { queryClient } from "@/hooks/reactQuery";
import {
  Profile,
  ProfileCover,
  ProfileAvatar,
  ProfileActions,
  ProfileIdentity,
  ProfileBio,
  ProfileStats,
  ProfileTabs,
  ProfileEditModal,
} from "@/features/profile";
import {
  ProfileHeaderSkeleton,
} from "@/features/profile/skeletons";

interface ProfilePageProps {
  params: Promise<{ userId: string }>;
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { userId } = await params;


  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Profile
        id={userId}
        type="user"
        className="flex flex-col gap-4 border-none!"
      >
        <Suspense fallback={<ProfileHeaderSkeleton />}>
          <ProfileCover />
          <div className="px-4">
            <div className="flex items-end justify-between -mt-16 mb-3">
              <ProfileAvatar size="xl" />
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
    </HydrationBoundary>
  );
}
