import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  PreviewCard,
  PreviewCardPopup,
  PreviewCardTrigger,
} from "@/components/ui/preview-card";
import { StarIcon } from "@heroicons/react/24/outline";
import { Calendar, CornerUpLeftIcon, MessageCircleIcon } from "lucide-react";
import React from "react";

export function UserCard() {
  return (
    <PreviewCard>
      <PreviewCardTrigger delay={0} render={<Button variant="link" />}>
        coss.com/ui
      </PreviewCardTrigger>
      <PreviewCardPopup align="start" sideOffset={5} className={"flex-col! gap-2 rounded-2xl!"}>
        <div className="flex">
          <div className="flex flex-col gap-2">
            <Avatar className="size-10 cursor-pointer border border-border">
              <AvatarImage
                src="https://i.pinimg.com/control1/736x/f2/bf/65/f2bf653cbb2732c2769445595d5f8686.jpg"
                alt={`'s profile photo`}
                className={"border-none! rounded-full"}
              />
              <AvatarFallback className="text-xl font-bold bg-bg-secondary text-text-primary ">
                PS
              </AvatarFallback>
            </Avatar>
          </div>
          <div className="flex gap-2 w-full justify-end items-center">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="size-4"
            >
              <path
                d="M18 2v2M6 2v2"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
                vector-effect="non-scaling-stroke"
              ></path>
              <path
                d="M11.995 13h.01m-.01 4h.01m3.986-4H16m-8 0h.009M8 17h.009"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
                vector-effect="non-scaling-stroke"
              ></path>
              <path
                d="M3.5 8h17M2.5 12.243c0-4.357 0-6.536 1.252-7.89C5.004 3 7.02 3 11.05 3h1.9c4.03 0 6.046 0 7.298 1.354C21.5 5.707 21.5 7.886 21.5 12.244v.513c0 4.357 0 6.536-1.252 7.89C18.996 22 16.98 22 12.95 22h-1.9c-4.03 0-6.046 0-7.298-1.354C2.5 19.293 2.5 17.114 2.5 12.756v-.513zM3 8h18"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
                vector-effect="non-scaling-stroke"
              ></path>
            </svg>
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="size-4"
            >
              <path
                d="M8.5 14.5H15.5M8.5 9.5H12"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
                vector-effect="non-scaling-stroke"
              ></path>
              <path
                d="M14.1706 20.8905C18.3536 20.6125 21.6856 17.2332 21.9598 12.9909C22.0134 12.1607 22.0134 11.3009 21.9598 10.4707C21.6856 6.22838 18.3536 2.84913 14.1706 2.57107C12.7435 2.47621 11.2536 2.47641 9.8294 2.57107C5.64639 2.84913 2.31441 6.22838 2.04024 10.4707C1.98659 11.3009 1.98659 12.1607 2.04024 12.9909C2.1401 14.536 2.82343 15.9666 3.62791 17.1746C4.09501 18.0203 3.78674 19.0758 3.30021 19.9978C2.94941 20.6626 2.77401 20.995 2.91484 21.2351C3.05568 21.4752 3.37026 21.4829 3.99943 21.4982C5.24367 21.5285 6.08268 21.1757 6.74868 20.6846C7.1264 20.4061 7.31527 20.2668 7.44544 20.2508C7.5756 20.2348 7.83177 20.3403 8.34401 20.5513C8.8044 20.7409 9.33896 20.8579 9.8294 20.8905C11.2536 20.9852 12.7435 20.9854 14.1706 20.8905Z"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linejoin="round"
                vector-effect="non-scaling-stroke"
              ></path>
            </svg>
            <Button size={"xs"}>Follow</Button>
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold w-full whitespace-nowrap">
            Vipin Bhati
          </p>
          <p className="text-xs text-muted-foreground w-full whitespace-nowrap">
            @vipinbhati &bull; 68 followers
          </p>
          <p className="text-xs w-full line-clamp-2 mt-2">
            Spite-fueled disaster. Dog pays rent, I just live here. Therapy?
            Nah, I just block faster. Voice notes at 3 a.m. or GTFO.
          </p>
        </div>
      </PreviewCardPopup>
    </PreviewCard>
  );
}
