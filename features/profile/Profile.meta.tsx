"use client";

import { MapPin, Link2, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProfileContext } from "./Profile.context";
import { formatRelativeDate, formatUrl } from "@/lib/utils/format";

export function ProfileMeta() {
  const { user: userData } = useProfileContext();
  const user = userData?.data;

  // Pure computation in render
  const joinedDate = user ? formatRelativeDate(user?.dob) : null;
  return null;

  // return (
  //   <div className="flex flex-wrap gap-[0.75rem] mt-[0.75rem]">
  //     {user?.location && (
  //       <span className="flex items-center gap-[0.25rem] text-[0.9375rem] text-text-secondary">
  //         <MapPin className="w-[1rem] h-[1rem] shrink-0" aria-hidden="true" />
  //         {user.location}
  //       </span>
  //     )}
  //     {user?.websiteUrl && (
  //       <Button
  //         variant="link"
  //         render={
  //           <a
  //             href={user.websiteUrl}
  //             target="_blank"
  //             rel="noopener noreferrer"
  //             aria-label={`Visit website: ${user.websiteUrl}`}
  //           />
  //         }
  //         className="p-0 h-auto text-[0.9375rem] text-brand gap-[0.25rem] hover:underline"
  //       >
  //         <Link2 className="w-[1rem] h-[1rem]" aria-hidden="true" />
  //         {formatUrl(user.websiteUrl)}
  //       </Button>
  //     )}
  //     {joinedDate && (
  //       <span className="flex items-center gap-[0.25rem] text-[0.9375rem] text-text-secondary">
  //         <CalendarDays
  //           className="w-[1rem] h-[1rem] shrink-0"
  //           aria-hidden="true"
  //         />
  //         Joined {joinedDate}
  //       </span>
  //     )}
  //   </div>
  // );
}
