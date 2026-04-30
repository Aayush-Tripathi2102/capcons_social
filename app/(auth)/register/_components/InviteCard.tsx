import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
} from "@/components/ui/input-group";
import { LinkIcon } from "@heroicons/react/24/outline";
import { X } from "lucide-react";
import Image from "next/image";
import React from "react";
import { cn } from "@/lib/utils";

interface InviteCardProps {
  name?: string;
  username?: string;
  bio?: string;
  pfpUrl?: string;
  coverUrl?: string;
  inviteLink?: string;
  className?: string;
}

export default function InviteCard({
  name = "Anshika Kaushik",
  username = "@lifeofanshi",
  bio = "Crafting digital experiences with passion and precision.",
  pfpUrl = "/invite/person.png",
  coverUrl = "/invite/invitebg.png",
  inviteLink = "https://anshi.com/capcorns/ahad",
  className,
}: InviteCardProps) {
  return (
    <Card className={cn("p-0! gap-0! overflow-hidden!", className)}>
      <CardHeader className="flex gap-2 items-center p-0! px-4! mt-2!">
        <X className="size-4" />
        <p className="text-sm text-foreground">Invite &amp; Earn</p>
      </CardHeader>
      <CardContent className="p-4! pt-2! gap-0! space-y-4">
        <div className="relative h-fit!">
          <div className="relative w-full h-[10rem] overflow-hidden! bg-primary-900 rounded-2xl">
            <Image src={coverUrl} alt="Invite" fill className="object-cover" />
          </div>
          <div className="size-[5rem] overflow-hidden! bg-primary-900 rounded-full absolute -bottom-10 left-5 border border-white">
            <Image src={pfpUrl} alt="Person" fill className="object-cover" />
          </div>
        </div>

        <div className="mt-13 space-y-1">
          <div className="flex items-end">
            <p className="text-sm font-medium">{name}</p>
            <p className="text-xs text-muted-foreground">{username}</p>
          </div>
          <p className="text-xs text-muted-foreground">{bio}</p>
        </div>

        <div className="space-y-2">
          <div>
            <p className="text-sm font-medium text-foreground">Bring your crew</p>
            <p className="text-xs text-muted-foreground">How it works:</p>
          </div>
          <div className="flex flex-col gap-2">
            {/* Step 1 – Share */}
            <span className="flex gap-2 items-center">
              <span className="size-8 relative items-center justify-center">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 10 10"
                  xmlns="http://www.w3.org/2000/svg"
                  className="absolute z-1 left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2"
                >
                  <path
                    d="M8.79889 7.3037C9.06418 7.3037 9.28782 7.40109 9.46982 7.59585C9.65182 7.79062 9.74128 8.01784 9.7382 8.27753L6.02263 9.73827L2.78366 8.76445V4.38222H3.68595L7.04985 5.69202C7.29046 5.79265 7.41076 5.97443 7.41076 6.23736C7.41076 6.38993 7.35832 6.52302 7.25344 6.63663C7.14856 6.75025 7.01592 6.8103 6.85551 6.81679H5.55992L4.75018 6.49056L4.59749 6.94826L5.55992 7.3037H8.79889ZM6.94805 0.598904C7.27504 0.199635 7.69148 0 8.19737 0C8.6169 0 8.97164 0.162305 9.2616 0.486914C9.55157 0.811523 9.70581 1.18482 9.72431 1.60682C9.72431 1.94116 9.57008 2.34043 9.2616 2.80462C8.95313 3.26881 8.64929 3.65672 8.35007 3.96835C8.05085 4.27997 7.58351 4.74254 6.94805 5.35605C6.30643 4.74254 5.83446 4.27997 5.53216 3.96835C5.22986 3.65672 4.92601 3.26881 4.62062 2.80462C4.31523 2.34043 4.16562 1.94116 4.17179 1.60682C4.17179 1.16535 4.3214 0.792046 4.62062 0.486914C4.91984 0.181781 5.28076 0.0194765 5.70336 0C6.19692 0 6.61182 0.199635 6.94805 0.598904ZM0 4.38222H1.85824V9.73827H0V4.38222Z"
                    fill="white"
                  />
                </svg>
                <Image src={coverUrl} alt="Step 1" fill className="object-cover rounded-full" />
              </span>
              <p className="text-xs text-foreground">Share the link</p>
            </span>
            {/* Step 2 – Earn */}
            <span className="flex gap-2 items-center">
              <span className="size-8 relative items-center justify-center">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 10 10"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="absolute z-1 left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2"
                >
                  <path
                    d="M5.26065 5.73934V9.56538H7.17367C7.55419 9.56538 7.91913 9.41422 8.1882 9.14515C8.45727 8.87608 8.60843 8.51114 8.60843 8.13062V6.2176C8.60843 6.09076 8.55804 5.96911 8.46835 5.87942C8.37866 5.78973 8.25702 5.73934 8.13018 5.73934H5.26065ZM1.4346 5.73934C1.30776 5.73934 1.18612 5.78973 1.09643 5.87942C1.00674 5.96911 0.956349 6.09076 0.956349 6.2176V8.13062C0.956349 8.51114 1.10751 8.87608 1.37658 9.14515C1.64565 9.41422 2.01059 9.56538 2.39111 9.56538H4.30413V5.73934H1.4346ZM2.63024 0.000280685C2.34783 0.000222397 2.06999 0.0716203 1.82259 0.207828C1.57519 0.344036 1.36627 0.540625 1.21529 0.779294C1.06431 1.01796 0.976168 1.29095 0.959073 1.57285C0.941978 1.85475 0.996486 2.13639 1.11752 2.39156H0.956349C0.702667 2.39156 0.459375 2.49233 0.279995 2.67171C0.100614 2.85109 -0.000161171 3.09438 -0.000161171 3.34807V3.82632C-0.000161171 4.08 0.100614 4.3233 0.279995 4.50268C0.459375 4.68206 0.702667 4.78283 0.956349 4.78283H4.30413V2.39156H5.26065V4.78283H8.60843C8.86211 4.78283 9.10541 4.68206 9.28479 4.50268C9.46417 4.3233 9.56494 4.08 9.56494 3.82632V3.34807C9.56494 3.09438 9.46417 2.85109 9.28479 2.67171C9.10541 2.49233 8.86211 2.39156 8.60843 2.39156H8.44726C8.55349 2.16733 8.60854 1.92229 8.60843 1.67417C8.60843 0.749707 7.85901 0.000280685 6.94267 0.000280685C6.10333 -0.014067 5.35869 0.522535 4.84743 1.40348L4.78239 1.5197C4.28835 0.604317 3.55806 0.0304108 2.7302 0.00123724L2.63024 0.000280685ZM6.93454 0.956791C7.1248 0.956791 7.30727 1.03237 7.4418 1.16691C7.57634 1.30144 7.65192 1.48391 7.65192 1.67417C7.65192 1.86444 7.57634 2.0469 7.4418 2.18144C7.30727 2.31598 7.1248 2.39156 6.93454 2.39156H5.43138C5.78577 1.48048 6.3635 0.947226 6.93454 0.956791ZM2.63837 0.956791C3.20271 0.947226 3.77901 1.48096 4.1334 2.39156H2.63024C2.43998 2.39048 2.25794 2.31386 2.12417 2.17857C1.99039 2.04327 1.91585 1.86037 1.91692 1.67011C1.918 1.47985 1.99462 1.29781 2.12992 1.16403C2.26521 1.03026 2.44811 0.955713 2.63837 0.956791Z"
                    fill="white"
                  />
                </svg>
                <Image src={coverUrl} alt="Step 2" fill className="object-cover rounded-full" />
              </span>
              <p className="text-xs text-foreground">
                You earn 50 xp points for each successful sign up
              </p>
            </span>
          </div>

          <div className="mt-4 space-y-1">
            <p className="text-xs text-muted-foreground">Your invite link:</p>
            <InputGroup>
              <InputGroupInput
                aria-label="invite-link"
                placeholder="Invite-link"
                type="text"
                readOnly
                value={inviteLink}
                className={"*:[input]:text-xs!"}
              />
              <InputGroupAddon align="inline-start" className="p-1 ml-1!">
                <LinkIcon className="size-6" />
              </InputGroupAddon>
              <InputGroupAddon align="inline-end" className="p-1 mr-1!">
                <Button size={"sm"} className="px-6">Copy</Button>
              </InputGroupAddon>
            </InputGroup>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
