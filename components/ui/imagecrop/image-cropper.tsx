"use client";

import React, { useCallback, type SyntheticEvent } from "react";

import ReactCrop, {
  centerCrop,
  makeAspectCrop,
  type Crop,
  type PixelCrop,
} from "react-image-crop";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";

import "react-image-crop/dist/ReactCrop.css";
import { CropIcon, Trash2Icon } from "lucide-react";
import { FileWithPath } from "react-dropzone";
import { ContentType, useUploadFileMulti } from "@/hooks/api";

export type FileWithPreview = FileWithPath & {
  preview: string;
};

interface ImageCropperProps {
  dialogOpen: boolean;
  setDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  selectedFile: FileWithPreview | null;
  setSelectedFile: React.Dispatch<React.SetStateAction<FileWithPreview | null>>;
  setImgUrl: React.Dispatch<React.SetStateAction<string>>;
  triggerImageCrop?: React.ReactNode;
  isDialogTriggerDisabled?: boolean;
}

export function ImageCropper({
  dialogOpen,
  setDialogOpen,
  selectedFile,
  setSelectedFile,
  setImgUrl,
  triggerImageCrop,
  isDialogTriggerDisabled = false,
}: ImageCropperProps) {
  const aspect = 1;

  const imgRef = React.useRef<HTMLImageElement | null>(null);

  const [crop, setCrop] = React.useState<Crop>();
  const { mutateAsync: uploadFile, isPending: isUploading } =
    useUploadFileMulti("useruploaded/profile");
  const [croppedImageUrl, setCroppedImageUrl] = React.useState<string>("");
  const [croppedImage, setCroppedImage] = React.useState<string>("");

  const handleUpload = useCallback(
    async ({
      file,
      contentType,
    }: {
      file: File;
      contentType: ContentType;
    }): Promise<string> => {
      const result = await uploadFile({
        contentType,
        fileOrUrl: file,
      });

      return result[0].url;
    },
    [uploadFile],
  );

  function onImageLoad(e: SyntheticEvent<HTMLImageElement>) {
    if (aspect) {
      const { width, height } = e.currentTarget;
      setCrop(centerAspectCrop(width, height, aspect));
    }
  }

  async function onCropComplete(crop: PixelCrop) {
    if (imgRef.current && crop.width && crop.height) {
      const croppedImageUrl = getCroppedImg(imgRef.current, crop);
      setCroppedImageUrl(croppedImageUrl);
    }
  }

  function getCroppedImg(image: HTMLImageElement, crop: PixelCrop): string {
    const canvas = document.createElement("canvas");
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    canvas.width = crop.width * scaleX;
    canvas.height = crop.height * scaleY;

    const ctx = canvas.getContext("2d");

    if (ctx) {
      ctx.imageSmoothingEnabled = false;

      ctx.drawImage(
        image,
        crop.x * scaleX,
        crop.y * scaleY,
        crop.width * scaleX,
        crop.height * scaleY,
        0,
        0,
        crop.width * scaleX,
        crop.height * scaleY,
      );
    }

    return canvas.toDataURL("image/png", 1.0);
  }

  async function onCrop() {
    try {
      if (croppedImageUrl) {
        // Convert the local data URI to a proper File object for uploading
        const res = await fetch(croppedImageUrl);
        const blob = await res.blob();
        const file = new File([blob], "avatar-crop.png", { type: "image/png" });

        const uploadedImageUrl = await handleUpload({
          file,
          contentType: "image",
        });

        console.log(uploadedImageUrl);

        // Set the remote URL
        setCroppedImage(uploadedImageUrl);
        setImgUrl(uploadedImageUrl);
      }
      setDialogOpen(false);
    } catch (error) {
      alert("Something went wrong!");
      console.log(error);
    }
  }

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      {!isDialogTriggerDisabled && (
        <DialogTrigger>
          {triggerImageCrop ? (
            triggerImageCrop
          ) : (
            <Avatar className="size-20 cursor-pointer ring-offset-0 ring-2 ring-slate-200">
              <AvatarImage
                src={croppedImage ? croppedImage : selectedFile?.preview}
                alt="@shadcn"
                className={"object-cover"}
              />
              <AvatarFallback>CN</AvatarFallback>
            </Avatar>
          )}
        </DialogTrigger>
      )}
      <DialogContent className="p-0 gap-0 max-h-[80vh]">
        <div className="p-6 size-full">
          <ReactCrop
            crop={crop}
            onChange={(_, percentCrop) => setCrop(percentCrop)}
            onComplete={(c) => onCropComplete(c)}
            aspect={aspect}
            className="w-full"
          >
            <Avatar className="rounded-none size-full max-h-116">
              <AvatarImage
                ref={imgRef}
                className="object-cover! max-h-116 w-full h-full rounded-none "
                // className="object-contain! max-h-[29rem] w-full h-full rounded-none "
                alt="Image Cropper Shell"
                src={selectedFile?.preview}
                onLoad={onImageLoad}
              />
              <AvatarFallback className="size-full min-h-116 rounded-none">
                Loading...
              </AvatarFallback>
            </Avatar>
          </ReactCrop>
        </div>
        <DialogFooter className="p-4 justify-center ">
          <span>
            <Button
              size={"sm"}
              type="reset"
              className="w-fit"
              variant={"outline"}
              onClick={() => {
                setSelectedFile(null);
              }}
            >
              <Trash2Icon className="mr-1.5 size-4" />
              Cancel
            </Button>
          </span>
          <span>
            <Button
              type="submit"
              size={"sm"}
              className="w-fit"
              onClick={onCrop}
            >
              <CropIcon className="mr-1.5 size-4" />
              Crop
            </Button>
          </span>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Helper function to center the crop
export function centerAspectCrop(
  mediaWidth: number,
  mediaHeight: number,
  aspect: number,
): Crop {
  return centerCrop(
    makeAspectCrop(
      {
        unit: "%",
        width: 50,
        height: 50,
      },
      aspect,
      mediaWidth,
      mediaHeight,
    ),
    mediaWidth,
    mediaHeight,
  );
}
