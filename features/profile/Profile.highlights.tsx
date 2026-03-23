"use client";

import { Plus } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useProfileContext } from "./Profile.context";
import { useProfileStore } from "@/stores/profile.store";

export function ProfileHighlights() {
  const { user: userData } = useProfileContext();
  const user = userData?.data
  const openEdit = useProfileStore((s) => s.openEditModal);

  // if (!user?.highlights.length && !user?.isOwner) return null;
  return null

  // return (
  //   <section aria-label="Highlights" className="mt-[0.75rem]">
  //     <ScrollArea className="w-full">
  //       <div className="flex gap-[0.75rem] pb-[0.5rem] px-[0.125rem]">
  //         {user?.isOwner && (
  //           <div className="flex flex-col items-center gap-[0.375rem] shrink-0">
  //             <Button
  //               variant="ghost"
  //               size="icon"
  //               onClick={openEdit}
  //               className="w-[4rem] h-[4rem] rounded-full border-[0.125rem] border-dashed border-border"
  //               aria-label="Add highlight"
  //             >
  //               <Plus className="w-[1.5rem] h-[1.5rem]" />
  //             </Button>
  //             <span className="text-[0.6875rem] text-text-secondary">New</span>
  //           </div>
  //         )}

  //         {user?.highlights.map((h) => (
  //           <div
  //             key={h.id}
  //             className="flex flex-col items-center gap-[0.375rem] shrink-0"
  //           >
  //             <div
  //               className="w-[4.25rem] h-[4.25rem] rounded-full p-[0.125rem] shrink-0"
  //               style={{
  //                 background:
  //                   "linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)",
  //               }}
  //             >
  //               <Avatar className="w-full h-full border-[0.125rem] border-bg-primary">
  //                 <AvatarImage src={h.coverUrl} alt={h.label} />
  //                 <AvatarFallback>{h.label[0]}</AvatarFallback>
  //               </Avatar>
  //             </div>
  //             <span className="text-[0.6875rem] text-text-secondary max-w-[4rem] truncate text-center">
  //               {h.label}
  //             </span>
  //           </div>
  //         ))}
  //       </div>
  //     </ScrollArea>
  //   </section>
  // );
}
