import { Button } from "@/components/ui/button";
import Image from "next/image";
import React from "react";

export default function SuggestedCard({ type }: { type: "user" | "circle" }) {
  return (
    <div className="py-6 space-y-4">
      <p className="text-sm sm:text-base px-6 font-semibold">
        Suggested {type === "user" ? "Individuals" : "Circles"}
      </p>
      <div className="flex gap-0 w-full! flex-nowrap overflow-x-auto scrollbar-hidden">
        {Array.from({ length: 15 }).map((item, i) => (
          <div
            key={i}
            className="px-6 py-2 flex items-center flex-col justify-center gap-4 shrink-0"
          >
            <div className="relative size-14 border border-border rounded-full overflow-hidden cursor-pointer">
              <Image
                src={
                  "https://assets.capcons.social//image/dNdnH2as_400x400_c1060cdd4c78.webp"
                }
                fill
                unoptimized
                loading="eager"
                alt={"suggested"}
              />
            </div>
            <div className="flex items-center flex-col gap-2">
              <p className="text-xs sm:text-sm font-medium select-none">sTupid Fellow</p>
              <Button
                variant={"outline"}
                size={"xs"}
                className="border-primary! rounded-full hover:bg-primary! active:bg-primary/80! px-2 sm:px-4 hover:text-white! transition-all duration-200 active:text-white! select-none text-xs! sm:text-sm!"
              >
                {type === "user" ? "Follow" : "Join"}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
