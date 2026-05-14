"use client";

import { cva } from "class-variance-authority";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, isItMyCircleCtx, isItMyCtx } from "@/lib/utils";
import { useProfileContext } from "./Profile.context";
import { BlobShape } from "./BlobAvatar";
import { useState, useEffect } from "react";
import { PhotoProvider, PhotoView } from "react-photo-view";
import { EnhancedImage } from "@/components/ehnanceImage";
import { FileUpload } from "@/components/common/file-upload";
import { TCircleProfileBySlugResponse } from "@/hooks/api/circles/types";
import { useChangeProfileImage } from "@/hooks/api/profile/queries";
import { useUpdateCircleProfile } from "@/hooks/api/circles/queries";
import { ProfileAvatarSkeleton } from "@/app/social/profile/[userslug]/_components/skeleton";
import { BlobSkeleton } from "./BlobSkeleton";
import { PencilIcon } from "lucide-react";
import {
  FileWithPreview,
  ImageCropper,
} from "@/components/ui/imagecrop/image-cropper";
import { FileWithPath } from "react-dropzone";

const avatarSizeVariants = cva(
  "rounded-full ring-[0.25rem] ring-bg-primary relative shrink-0",
  {
    variants: {
      size: {
        xl: "w-[5rem] h-[5rem] sm:w-[6rem] sm:h-[6rem] md:w-[8rem] md:h-[8rem]",
        lg: "w-[2.5rem] h-[2.5rem] sm:w-[2.75rem] sm:h-[2.75rem] md:w-[3rem] md:h-[3rem]",
        md: "w-[2rem] h-[2rem] sm:w-[2.25rem] sm:h-[2.25rem] md:w-[2.5rem] md:h-[2.5rem]",
        sm: "w-[1.5rem] h-[1.5rem] sm:w-[1.75rem] sm:h-[1.75rem] md:w-[2rem] md:h-[2rem]",
      },
    },
    defaultVariants: { size: "md" },
  },
);

interface ProfileAvatarProps {
  size?: "xl" | "lg" | "md" | "sm";
  className?: string;
}

export function ProfileAvatar({ size = "xl", className }: ProfileAvatarProps) {
  const { data: profileData, isLoading, type } = useProfileContext();
  const [selectedImage, setSelectedImage] = useState<FileWithPreview | null>(
    null,
  );
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [imgUrl, setImgUrl] = useState("");
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(
    "loading",
  );
  const { mutateAsync: updateProfile, isPending: isUploadPendingCircle } =
    useUpdateCircleProfile();
  const {
    mutateAsync: updateImageProfile,
    isPending: isUpdateImageProfilePending,
  } = useChangeProfileImage();

  const user = profileData;
  const entityId = user?.id ?? "";
  const canIChangeCoverImage =
    type === "user" ? isItMyCtx(entityId) : isItMyCircleCtx(entityId);

  const handleImageSelect = (file: File) => {
    const fileWithPreview = Object.assign(file as FileWithPath, {
      preview: URL.createObjectURL(file),
    });
    setSelectedImage(fileWithPreview);
    setIsDialogOpen(true);
  };

  useEffect(() => {
    if (imgUrl) {
      if (type === "circle") {
        const rawData = user?.data
          ?.data as TCircleProfileBySlugResponse["data"];

        updateProfile({
          section: "branding",
          payload: {
            language: rawData?.language || "en",
            brand_color_hex: rawData?.color_1_hex,
            logo_url: imgUrl,
            dark_logo_url: rawData?.dark_logo_url,
            typography: rawData?.typography || "inter",
            cover_image_url: rawData?.cover_image_url,
          },
        }).then(() => setSelectedImage(null));
      } else if (type === "user") {
        if (!canIChangeCoverImage) return;

        updateImageProfile({
          img_url: imgUrl,
        }).then(() => setSelectedImage(null));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imgUrl]);

  if (isLoading && type === "user") {
    return <ProfileAvatarSkeleton />;
  }
  if (isLoading && type === "circle") {
    return (
      <BlobSkeleton
        size={140}
        bumps={11}
        variance={3}
        className="z-999! dark:[&_path]:stroke-border [&_path]:stroke-white cursor-pointer"
      />
    );
  }

  return (
    <>
      {selectedImage && (
        <ImageCropper
          dialogOpen={isDialogOpen}
          setDialogOpen={setIsDialogOpen}
          selectedFile={selectedImage}
          setSelectedFile={setSelectedImage}
          setImgUrl={setImgUrl}
          triggerImageCrop={
            <div className="absolute top-0 left-0 opacity-0 pointer-events-none" />
          }
          isDialogTriggerDisabled={true}
        />
      )}
      {type === "user" ? (
        <div
          className={cn(
            avatarSizeVariants({ size }),
            className,
            "border-none! ring-1! ring-border! z-10 relative",
          )}
        >
          <PhotoProvider className="my-photo-scope cursor-pointer w-full h-full [&_img]:rounded-full! [&_img]:aspect-square! [&_img]:size-80! [&_img]:max-h-full [&_img]:object-cover!">
            <PhotoView key={user?.pfp_url} src={user?.pfp_url}>
              <Avatar
                className={cn(
                  avatarSizeVariants({ size }),
                  "ring-1 cursor-pointer",
                )}
              >
                <AvatarImage
                  src={user?.pfp_url}
                  alt={`${user?.name}'s profile photo`}
                  className={cn(
                    "object-cover!",
                    "border-none!",
                    avatarSizeVariants({ size }),
                    status !== "loaded" && "hidden",
                  )}
                  onLoad={() => setStatus("loaded")}
                  onError={() => setStatus("error")}
                />
                {status === "loading" && (
                  <Skeleton
                    className={cn("rounded-full", avatarSizeVariants({ size }))}
                  />
                )}
                {status === "error" && (
                  <AvatarFallback className="text-xl font-bold bg-bg-secondary text-text-primary ">
                    {user?.name?.[0]?.toUpperCase()}
                  </AvatarFallback>
                )}
              </Avatar>
            </PhotoView>
          </PhotoProvider>
          {canIChangeCoverImage && (
            <FileUpload
              id="avatar-upload"
              accept="images"
              variant="plain"
              className="absolute! right-1! sm:top-2! top-1 z-8! aspect-auto! sm:size-8 size-4 rounded-full! border border-border bg-white shadow-sm hover:bg-bg-secondary transition-colors"
              showHoverOverlay={false}
              clickToUpload
              accessibilityLabel="Upload profile photo"
              onChange={({ file }) => handleImageSelect(file)}
              customContent={
                <div className="flex items-center justify-center w-full h-full text-text-primary">
                  <PencilIcon className="size-2 sm:size-3" />
                </div>
              }
            />
          )}
        </div>
      ) : (
        <div className="relative">
          <BlobShape
            size={140}
            bumps={11}
            variance={3}
            className="z-999! dark:[&_path]:stroke-border [&_path]:stroke-white cursor-pointer"
            border
            borderWidth={2}
          >
            <PhotoProvider className="my-photo-scope cursor-pointer! [&_img]:rounded-full! [&_img]:aspect-square! [&_img]:size-80! [&_img]:max-h-full [&_img]:object-cover!">
              <PhotoView key={user?.pfp_url ?? ""} src={user?.pfp_url ?? ""}>
                <EnhancedImage
                  alt={`${user?.name}'s profile photo`}
                  src={user?.pfp_url ?? ""}
                  className="w-full h-full object-cover!"
                  sizes="7.5rem"
                  width={300}
                  height={300}
                  loading="eager"
                />
              </PhotoView>
            </PhotoProvider>
          </BlobShape>
          {canIChangeCoverImage && (
            <FileUpload
              id="avatar-upload"
              accept="images"
              variant="plain"
              className="absolute! right-1! sm:top-2! top-1 z-8! aspect-auto! sm:size-8 size-4 rounded-full! border border-border bg-white shadow-sm hover:bg-bg-secondary transition-colors"
              showHoverOverlay={false}
              clickToUpload
              accessibilityLabel="Upload profile photo"
              onChange={({ file }) => handleImageSelect(file)}
              customContent={
                <div className="flex items-center justify-center w-full h-full text-text-primary">
                  <PencilIcon className="size-2 sm:size-3" />
                </div>
              }
            />
          )}
        </div>
      )}
    </>
  );
}
