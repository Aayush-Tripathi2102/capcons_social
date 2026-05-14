"use client";

import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";
import { useProfileContext } from "./Profile.context";
import { useUpdateCircleProfile } from "@/hooks/api/circles/queries";
import { useUploadFile } from "@/hooks/api";
import { Button } from "@/components/ui/button";
import { Camera, Loader2 } from "lucide-react";
import { FileUpload } from "@/components/common/file-upload";
import { EnhancedImage } from "@/components/ehnanceImage";
import { useChangeCoverImage } from "@/hooks/api/profile/queries";
import { TCircleProfileBySlugResponse } from "@/hooks/api/circles/types";
import { isItMyCircleCtx, isItMyCtx } from "@/lib/utils";

export function ProfileCover() {
  const { data: profileData, isLoading, type } = useProfileContext();
  const { mutateAsync: updateProfile, isPending: isUploadPendingCircle } =
    useUpdateCircleProfile();
  const { mutateAsync: changeCoverImage, isPending: isUploadPendingUser } =
    useChangeCoverImage();

  const {
    isPending: isUploadPending,
    mutateAsync: UploadBannerImageMutateAsync,
  } = useUploadFile();

  const user = profileData;
  const entityId = user?.id ?? "";
  const canIChangeCoverImage =
    type === "user" ? isItMyCtx(entityId) : isItMyCircleCtx(entityId);

  const handleImageUpload = async (file: File): Promise<string | null> => {
    const result = await UploadBannerImageMutateAsync({
      contentType: "image",
      fileOrUrl: file,
    });

    if (type === "circle") {
      const rawData = user?.data?.data as TCircleProfileBySlugResponse["data"];

      await updateProfile({
        section: "branding",
        payload: {
          language: rawData?.language || "en",
          brand_color_hex: rawData?.color_1_hex,
          logo_url: rawData?.logo_url,
          dark_logo_url: rawData?.dark_logo_url,
          typography: rawData?.typography || "inter",
          cover_image_url: result[0].url,
        },
      });
    }
    if (type === "user") {
      if (!canIChangeCoverImage) {
        return null;
      }
      await changeCoverImage({
        img_url: result[0].url,
      });
    }

    return result[0].url;
  };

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
        {(isUploadPendingCircle || isUploadPendingUser || isUploadPending) && (
          <div className="absolute inset-0 z-8 bg-black/40 flex items-center justify-center">
            <Loader2 className="w-6 h-6 text-white animate-spin" />
          </div>
        )}

        <EnhancedImage
          src={
            user?.cover_url ||
            `https://ui-avatars.com/api/?background=000&name=`
          }
          alt=""
          fill
          className="object-cover bg-black"
          sizes="37.5rem"
          loading="eager"
        />
        {canIChangeCoverImage && (
          <FileUpload
            id="cover-upload"
            accept="images"
            variant="plain"
            className="absolute! inset-0 aspect-auto! rounded-none! border-none shadow-none bg-transparent lg:bg-transparent dark:bg-transparent dark:lg:bg-transparent hover:bg-transparent hover:ring-0"
            showHoverOverlay
            clickToUpload
            accessibilityLabel="Upload cover photo"
            onChange={({ file }) => {
              handleImageUpload(file);
            }}
            customContent={
              <div className="absolute z-2 inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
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
          />
        )}
      </div>
    </>
  );
}
