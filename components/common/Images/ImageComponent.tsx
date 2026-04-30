import { useCallback, useEffect, useId, useMemo, useState, memo } from "react";
import { PhotoProvider, PhotoView } from "react-photo-view";
import "react-photo-view/dist/react-photo-view.css";
import { Skeleton } from "@/components/ui/skeleton";
import { MediaImage } from "@/components/posts/_components/type";
import { EnhancedImage } from "@/components/ehnanceImage";
import {
  releasePhotoViewSessionOwner,
  syncPhotoViewSession,
} from "@/components/media/hooks/usePhotoViewScrollLock";
import {
  getAspectRatio,
  getGridClass,
  getItemClass,
} from "./utils";
import { ImageError } from "./ImageError";

const ImageItem = memo(function ImageItem({
  image,
  index,
  images,
  isSingle,
  hasMore,
}: {
  image: MediaImage;
  index: number;
  images: MediaImage[];
  isSingle: boolean;
  hasMore: boolean;
}) {
  const [isLoaded, setLoaded] = useState(false);
  const [isError, setError] = useState(false);

  const itemClass = useMemo(() => getItemClass(index, images), [index, images]);
  const aspectRatio = useMemo(() => getAspectRatio(index, images), [index, images]);

  const style = useMemo(
    () => ({
      aspectRatio: isSingle ? (!isLoaded && !isError ? "4/3" : "auto") : aspectRatio,
      maxHeight: isSingle ? "30rem" : undefined,
      maxWidth: isSingle ? "100%" : undefined,
      width: isSingle ? (!isLoaded && !isError ? "100%" : "fit-content") : undefined,
    }),
    [isSingle, isLoaded, isError, aspectRatio]
  );

  const innerStyle = useMemo(
    () =>
      isSingle
        ? {
            width: "auto",
            height: "100%",
            maxHeight: "30rem",
            objectFit: "contain" as const,
            objectPosition: "left",
          }
        : undefined,
    [isSingle]
  );

  return (
    <PhotoView src={image.url}>
      <div
        className={`
          ${itemClass}
          ${isSingle ? "rounded-2xl border border-border" : ""}
        `}
        style={style}
      >
        {!isError && (
          <EnhancedImage
            src={image.url}
            alt={`Image ${index + 1}`}
            fill={!isSingle}
            width={isSingle ? 800 : undefined}
            height={isSingle ? 600 : undefined}
            sizes="(max-width: 768px) 100vw, 50vw"
            style={innerStyle}
            className={`transition-opacity duration-300 ${
              isSingle
                ? "block"
                : "h-full w-full object-cover hover:opacity-90"
            } ${isLoaded ? "opacity-100" : "opacity-0"}`}
            loading={index === 0 ? "eager" : "lazy"}
            priority={index === 0}
            placeholder="blur"
            blurDataURL="L7HoE}D%^,%M~qRj00WB%M%MD%IU"
            onLoad={() => setLoaded(true)}
            onError={() => setError(true)}
          />
        )}

        {!isLoaded && !isError && (
          <Skeleton className="absolute inset-0 h-full w-full rounded-2xl" />
        )}

        {isError && <ImageError />}

        {hasMore && index === 3 && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-2xl font-bold text-white">
            +{images.length - 4}
          </div>
        )}
      </div>
    </PhotoView>
  );
});

export function ImageComponent({
  images,
  isSingle,
  hasMore,
  variant = "feed",
}: {
  images: MediaImage[];
  isSingle: boolean;
  hasMore: boolean;
  variant?: "feed" | "message";
}) {
  const photoViewOwnerId = useId();
  const gridClass = useMemo(() => getGridClass(images), [images]);

  const handleVisibleChange = useCallback(
    (visible: boolean) => {
      syncPhotoViewSession(photoViewOwnerId, visible);
    },
    [photoViewOwnerId],
  );

  useEffect(() => {
    return () => {
      releasePhotoViewSessionOwner(photoViewOwnerId);
    };
  }, [photoViewOwnerId]);

  if (!images?.length) return null;

  return (
    <PhotoProvider onVisibleChange={handleVisibleChange}>
      <div
        data-media-kind="image"
        onClick={(e) => {
          if (!isSingle && variant === "feed") e.stopPropagation();
        }}
        className={`
          ${variant === "feed" ? "mt-3" : "mt-1"}
          ${!isSingle && variant === "message" ? "overflow-hidden rounded-2xl border border-border w-[16rem] sm:w-[20rem] max-w-full" : ""}
          ${!isSingle && variant === "feed" ? "overflow-hidden rounded-2xl border border-border max-w-full" : ""}
          ${gridClass}
        `}
        style={{ contentVisibility: "auto", containIntrinsicSize: "300px" }}
      >
        {images.map((image, index) => (
          <ImageItem
            key={image.url}
            image={image}
            index={index}
            images={images}
            isSingle={isSingle}
            hasMore={hasMore}
          />
        ))}
      </div>
    </PhotoProvider>
  );
}
