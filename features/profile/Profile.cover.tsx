"use client";

import Image from "next/image";
import { Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useProfileContext } from "./Profile.context";
import { FileUpload } from "@/components/common/file-upload";
import { useUpdateProfile, useUploadFile } from "@/hooks/api";

export function ProfileCover() {
  const { user: userData, isLoading } = useProfileContext();
  // const { mutateAsync: updateProfile } = useUpdateProfile();

  // const {
  //   isPending: isUploadPending,
  //   mutateAsync: UploadBannerImageMutateAsync,
  // } = useUploadFile();

  const user = userData?.data;
  console.log(user?.cover_url);

  // const handleImageUpload = async (file: File): Promise<string> => {
  //   const result = await UploadBannerImageMutateAsync({
  //     contentType: "image",
  //     fileOrUrl: file,
  //   });

  //   await updateProfile({
  //     ...user,
  //     cover_url: result[0].url,
  //   });

  //   return result[0].url;
  // };

  if (isLoading) {
    return <Skeleton className="w-full h-37.5 sm:h-50" />;
  }

  return (
    <>
      <div
        className="relative w-full h-37.5 sm:h-50 bg-bg-secondary overflow-hidden group"
        role="img"
        aria-label={`${user?.name}'s cover photo`}
      >
        {/* {user?.cover_url && ( */}
          <Image
            src={
              "https://assets.capcons.social//image/1500x500_eabe366d759c.webp"
            }
            alt=""
            fill
            className="object-cover"
            priority
            sizes="37.5rem"
          />
        {/* )} */}
        {/* <FileUpload
          id="cover-upload"
          accept="images"
          variant="plain"
          className="absolute! inset-0 z-10 aspect-auto! rounded-none! border-none shadow-none bg-transparent lg:bg-transparent dark:bg-transparent dark:lg:bg-transparent hover:bg-transparent hover:ring-0"
          showHoverOverlay
          clickToUpload
          accessibilityLabel="Upload cover photo"
          onChange={({ file }) => {
            console.log("Cover file selected:", file);
            handleImageUpload(file);
          }}
          customContent={
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
              <Button
                size="icon"
                variant="ghost"
                className="rounded-full cursor-pointer bg-black/50 hover:bg-black/70 w-10 h-10"
                aria-label="Edit cover photo"
              >
                <Camera className="w-4 h-4 text-white" />
              </Button>
            </div>
          }
        /> */}
      </div>
    </>
  );
}
