"use client";

import Image from "next/image";
import { Play } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogTrigger, DialogPopup } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { queryKeys } from "@/lib/query-keys";
import { fetchMedia } from "@/lib/api/profile.api";
import { useProfileContext } from "./Profile.context";

export function ProfileMedia() {
  const { user:userData } = useProfileContext();
  const user = userData?.data

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.media(user?._id ?? ""),
    queryFn: () => fetchMedia(user?._id ?? ""),
    enabled: !!user?._id,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-[0.125rem]">
        {Array.from({ length: 9 }).map((_, i) => (
          <Skeleton key={i} className="aspect-square" />
        ))}
      </div>
    );
  }

  return (
    <section
      aria-label="Media grid"
      className="grid grid-cols-3 gap-[0.125rem]"
    >
      {data?.items.map((item) => (
        <Dialog key={item.id}>
          <DialogTrigger
            render={
              <button
                aria-label={`View ${item.alt}`}
                className="relative aspect-square overflow-hidden group w-full"
              />
            }
          >
            <Image
              src={item.url}
              alt={item.alt}
              fill
              loading="lazy"
              className="object-cover group-hover:opacity-90 transition-opacity duration-150"
              sizes="12.5rem"
            />
            {item.type === "video" && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <Play className="w-[2.5rem] h-[2.5rem] text-white drop-shadow-lg" />
              </div>
            )}
          </DialogTrigger>
          <DialogPopup className="max-w-[37.5rem] p-0 bg-transparent border-0 shadow-none">
            <div className="relative w-full aspect-square md:aspect-video rounded-[0.75rem] overflow-hidden">
              <Image
                src={item.url}
                alt={item.alt}
                fill
                className="object-contain bg-black/90"
                sizes="37.5rem"
              />
            </div>
          </DialogPopup>
        </Dialog>
      ))}
    </section>
  );
}
