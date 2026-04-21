import { HomeSidebar } from "../../_components/HomeSidebar";
import { API_URL, API_ENDPOINTS } from "@/config/constants";
import { cookies } from "next/headers";
import dynamic from "next/dynamic";
import { Profile } from "@/features/profile";
import {
  ProfileCoverSkeleton,
  ProfileAvatarSkeleton,
  ProfileActionsSkeleton,
  ProfileIdentitySkeleton,
  ProfileBioSkeleton,
  ProfileStatsSkeleton,
  ProfileTabsSkeleton,
} from "./_components/skeleton";
import CircleHeader from "../../circle/[circleslug]/_components/CircleHeader";
import QueryBoundaryWrapper from "./QueryBoundaryWrapper";
import { Suspense } from "react";
import { LottieLoader } from "@/components/loader";
import { ProfileHeaderSkeleton } from "@/features/profile/skeletons";

const ProfileCover = dynamic(
  () => import("@/features/profile").then((m) => m.ProfileCover),
  { loading: () => <ProfileCoverSkeleton /> },
);
const ProfileAvatar = dynamic(
  () => import("@/features/profile").then((m) => m.ProfileAvatar),
  { loading: () => <ProfileAvatarSkeleton /> },
);
const ProfileActions = dynamic(
  () => import("@/features/profile").then((m) => m.ProfileActions),
  { loading: () => <ProfileActionsSkeleton /> },
);
const ProfileIdentity = dynamic(
  () => import("@/features/profile").then((m) => m.ProfileIdentity),
  { loading: () => <ProfileIdentitySkeleton /> },
);
const ProfileBio = dynamic(
  () => import("@/features/profile").then((m) => m.ProfileBio),
  { loading: () => <ProfileBioSkeleton /> },
);
const ProfileStats = dynamic(
  () => import("@/features/profile").then((m) => m.ProfileStats),
  { loading: () => <ProfileStatsSkeleton /> },
);
const ProfileEditModal = dynamic(() =>
  import("@/features/profile").then((m) => m.ProfileEditModal),
);
const ProfileTabs = dynamic(
  () => import("@/features/profile").then((m) => m.ProfileTabs),
  { loading: () => <ProfileTabsSkeleton /> },
);

interface ProfileLayoutProps {
  children: React.ReactNode;
  params: Promise<{ userslug: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ userslug: string }>;
}) {
  const { userslug } = await params;

  try {
    const cookieStore = await cookies();
    const res = await fetch(
      `${API_URL}${API_ENDPOINTS.profile.userBySlug(userslug)}`,
      {
        headers: {
          Cookie: cookieStore.toString(),
        },
      },
    );
    if (!res.ok) throw new Error("Failed to fetch");
    const user = await res.json();
    return {
      title: `${user?.data?.name} (@${user?.data?.name})`,
      description: user?.data?.description,
      openGraph: {
        images: [user?.data?.pfp_url].filter(Boolean),
      },
      twitter: {
        card: "summary_large_image",
        title: user?.data?.name,
        description: user?.data?.description,
        images: [user?.data?.pfp_url].filter(Boolean),
      },
    };
  } catch (error) {
    console.log(error);
    return {
      title: "Profile Not Found",
    };
  }
}

export default async function ProfileLayout({
  children,
  params,
}: ProfileLayoutProps) {
  const { userslug } = await params;

  return (
    <>
      <QueryBoundaryWrapper>
        <Suspense fallback={<ProfileHeaderSkeleton />}>
          <div className="bg-card md:max-w-150! w-full min-w-0 pb-20 min-h-svh">
            <CircleHeader username={userslug} type="user" />
            <Profile
              id={userslug}
              type="user"
              className="flex flex-col gap-0 border-none!"
            >
              <ProfileCover />
              <div className="px-4">
                <div className="flex items-end justify-between -mt-20 mb-3">
                  <ProfileAvatar size="xl" />
                  <ProfileActions />
                </div>
                <ProfileIdentity />
                <ProfileBio />
                <ProfileStats />
              </div>

              <ProfileTabs />
              {children}
              <ProfileEditModal />
            </Profile>
          </div>
        </Suspense>
      </QueryBoundaryWrapper>
      <div className="w-90 hidden md:block shrink-0  float-right  h-screen">
        <HomeSidebar />
      </div>
    </>
  );
}
