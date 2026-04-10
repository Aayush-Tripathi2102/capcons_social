"use client";

import { ProfileActionsSkeleton, ProfileAvatarSkeleton, ProfileBioSkeleton, ProfileCoverSkeleton, ProfileIdentitySkeleton, ProfileStatsSkeleton } from "@/app/social/profile/[userslug]/_components/skeleton";
import { Skeleton } from "@/components/ui/skeleton";

// export function ProfileHeaderSkeleton() {
//   return (
//     <div className="flex flex-col">
//       <ProfileCoverSkeleton/>
//       <div className="px-4">
//         <div className="flex items-end justify-between -mt-16 mb-3">
//           <ProfileAvatarSkeleton/>
//           <ProfileActionsSkeleton/>
//         </div>
//         <ProfileIdentitySkeleton/>
//         <ProfileBioSkeleton/>
//         <ProfileStatsSkeleton/>
//       </div>
//     </div>
//   );
// }

export function ProfileFeedSkeleton() {
  return (
    <div className="flex flex-col">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="flex gap-3 p-4 border-b border-border"
        >
          <Skeleton className="w-10 h-10 rounded-full shrink-0" />
          <div className="flex flex-col gap-2 flex-1">
            <Skeleton className="h-3.5 w-[55%] rounded-lg" />
            <div className="flex flex-col gap-1">
              <Skeleton className="h-3.5 w-full rounded-lg" />
              <Skeleton className="h-3.5 w-[75%] rounded-lg" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
