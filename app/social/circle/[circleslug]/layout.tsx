import { API_URL, API_ENDPOINTS } from "@/config/constants";
import { HomeSidebar } from "../../_components/HomeSidebar";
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
} from "../../profile/[userslug]/_components/skeleton";
import CircleHeader from "./_components/CircleHeader";
import QueryBoundaryWrapper from "./QueryBoundaryWrapper";
import { Suspense } from "react";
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
const ProfileTabs = dynamic(
  () => import("@/features/profile").then((m) => m.ProfileTabs),
  { loading: () => <ProfileTabsSkeleton /> },
);

interface CircleProfileLayoutProps {
  children: React.ReactNode;
  params: Promise<{ circleslug: string }>;
}

export async function generateMetadata({ params }: CircleProfileLayoutProps) {
  const { circleslug } = await params;

  try {
    const res = await fetch(
      `${API_URL}/${API_ENDPOINTS.circles.profileBySlug(circleslug)}`,
    );
    if (!res.ok) throw new Error("Failed to fetch");
    const circle = await res.json();

    return {
      title: `${circle?.data?.circle_name} (@${circle?.data?.slug})`,
      description: circle?.data?.description,
      openGraph: {
        images: [circle?.data?.logo_url].filter(Boolean),
      },
      twitter: {
        card: "summary_large_image",
        title: circle?.data?.circle_name,
        description: circle?.data?.description,
        images: [circle?.data?.logo_url].filter(Boolean),
      },
    };
  } catch (error) {
    console.log(error);
    return {
      title: "Circle Not Found",
    };
  }
}

export default async function CircleProfileLayout({
  children,
  params,
}: CircleProfileLayoutProps) {
  const { circleslug } = await params;

  return (
    <>
      <div className="bg-card md:max-w-150! w-full min-w-0 pb-20 min-h-svh">
        <QueryBoundaryWrapper>
          <Suspense fallback={<ProfileHeaderSkeleton />}>
            <CircleHeader username={circleslug} type="circle" />
            <Profile
              id={circleslug}
              type="circle"
              className="flex flex-col gap-0 border-none!"
            >
              <ProfileCover />
              <div className="px-4">
                <div className="flex items-end justify-between -mt-10 md:-mt-20 mb-3">
                  <ProfileAvatar size="xl" />
                  <ProfileActions />
                </div>
                <ProfileIdentity />
                <ProfileBio />
                <ProfileStats />
              </div>

              <ProfileTabs />
              {children}
            </Profile>
          </Suspense>
        </QueryBoundaryWrapper>
      </div>
      <div className="w-90 hidden md:block shrink-0 float-right h-screen">
        <HomeSidebar />
      </div>
    </>
  );
}
