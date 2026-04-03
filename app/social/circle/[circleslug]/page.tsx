import React from "react";
import {
  Profile,
} from "@/features/profile";
import CircleHeader from "./_components/CircleHeader";
import { ProfileHeaderSkeleton } from "@/features/profile/skeletons";
import dynamic from "next/dynamic";
import ProfileTabLoader from "../../profile/[userslug]/_components/ProfileTabLoader";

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


export default async function CircleProfilePage({
  params,
}: {
  params: Promise<{ circleslug: string }>;
}) {
  const { circleslug } = await params;
  return (
    <>
        <Profile id={circleslug} type="circle" className="border-none!">
          <div className="flex-1 bg-card w-full pb-20 min-h-svh">
            <CircleHeader />
            <div className="flex flex-col">
              <ProfileCover />
              <div className="px-4">
                <div className="flex items-end justify-between -mt-16 mb-3">
                  <ProfileAvatar size="xl" className="" />
                  <ProfileActions />
                </div>
                <ProfileIdentity />
                <ProfileBio />
                {/* <ProfileMeta /> */}
                <ProfileStats />
                {/* <ProfileHighlights /> */}
              </div>
              <ProfileTabs />
              {/* {(posts ?? []).map((post) => (
              <CapconsPost data={post} key={post.id} />
              ))} */}
            </div>
          </div>
        </Profile>
    </>
  );
}
