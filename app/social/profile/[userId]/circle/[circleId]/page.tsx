import React from "react";
import CircleHeader from "./_components/CircleHeader";
import { HomeSidebar } from "@/app/social/_components/HomeSidebar";
import {
  Profile,
  ProfileActions,
  ProfileAvatar,
  ProfileBio,
  ProfileCover,
  ProfileIdentity,
  ProfileStats,
  ProfileTabs,
} from "@/features/profile";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { queryClient } from "@/hooks/reactQuery";

export default async function CircleProfilePage({
  params,
}: {
  params: Promise<{ circleId: string }>;
}) {
  const { circleId } = await params;
  return (
    <>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <Profile id={circleId} type="circle" className="border-none!">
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
      </HydrationBoundary>
    </>
  );
}
