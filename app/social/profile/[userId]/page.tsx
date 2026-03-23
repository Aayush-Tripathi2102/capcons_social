import { Suspense } from "react";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { createQueryClient } from "@/hooks/reactQuery";
import {
  Profile,
  ProfileCover,
  ProfileAvatar,
  ProfileActions,
  ProfileIdentity,
  ProfileBio,
  ProfileMeta,
  ProfileStats,
  ProfileHighlights,
  ProfileTabs,
  ProfileEditModal,
} from "@/features/profile";
import { fetchProfile } from "@/lib/api/profile.api";
import { queryKeys } from "@/lib/query-keys";
import {
  ProfileHeaderSkeleton,
} from "@/features/profile/skeletons";

interface ProfilePageProps {
  params: Promise<{ userId: string }>;
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { userId } = await params;
  // const queryClient = createQueryClient();
  // console.log(userId)
  // await queryClient.prefetchQuery({
  //   queryKey: queryKeys.profile(userId),
  //   queryFn: () => fetchProfile(userId),
  // });

  return (
    // <HydrationBoundary state={dehydrate(queryClient)}>
      <Profile userId={userId} className="flex flex-col gap-4">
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
    // </HydrationBoundary>
  );
}
