"use client";
import { PhotoProvider, PhotoView } from "react-photo-view";
import "react-photo-view/dist/react-photo-view.css";
import { useRef, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import Image from "next/image";
import { MediaImage } from "@/components/posts/_components/type";

export function ImageComponent({ images }: { images: MediaImage[] }) {
  const [statuses, setStatuses] = useState<
    Record<number, "loading" | "loaded" | "error">
  >(() => {
    const init: Record<number, "loading" | "loaded" | "error"> = {};
    images.forEach((_, i) => (init[i] = "loading"));
    return init;
  });

  const refs = useRef<(HTMLDivElement | null)[]>([]);

  const count = Math.min(images.length, 4);
  const hasMore = images.length > 4;

  const gridClass =
    count === 2 ? "grid-cols-2" : count === 3 ? "grid-cols-2" : "grid-cols-2";
  if (!images?.length) return null;
  if (images.length === 1) {
    return (
      <PhotoProvider>
        <PhotoView key={images[0].url} src={images[0].url}>
          <div
            ref={(el) => {
              refs.current[0] = el;
            }}
            data-index={0}
            className="mt-3 max-w-fit overflow-hidden rounded-2xl border/10 border-border bg-muted relative"
          >
            <Image
              src={images[0].url}
              alt={images[0].alt ?? "Post image"}
              className="block h-auto max-h-120 w-full object-cover!"
              onLoad={() => setStatuses((prev) => ({ ...prev, 0: "loaded" }))}
              onError={() => setStatuses((prev) => ({ ...prev, 0: "error" }))}
              fill
              preload={true}
                // placeholder="blur"
                // blurDataURL=""
            />
            {statuses[0] === "loading" && (
              <Skeleton className="absolute inset-0 w-full h-full" />
            )}
            {statuses[0] === "error" && null}
          </div>
        </PhotoView>
      </PhotoProvider>
    );
  }

  return (
    <PhotoProvider>
      <div
        onClick={(e) => e.stopPropagation()}
        className={`mt-3 grid ${gridClass} gap-0.5 rounded-2xl overflow-hidden border border-border`}
      >
        {images.map((img, index) => (
          <PhotoView key={index} src={img.url}>
            <div
              ref={(el) => {
                refs.current[index] = el;
              }}
              key={index}
              className={`relative cursor-zoom-in overflow-hidden bg-muted ${
                count === 3 && index === 0 ? "row-span-2" : ""
              } ${index > 3 ? "hidden" : ""}`}
              style={{
                aspectRatio:
                  count === 2
                    ? "1/1"
                    : count === 3 && index === 0
                      ? "auto"
                      : "1/1",
              }}
            >
              <Image
                src={img.url}
                alt={img.alt ?? `Image ${index + 1}`}
                className="w-full h-full object-cover hover:opacity-90 transition-opacity"
                fill
                onLoad={() =>
                  setStatuses((prev) => ({ ...prev, [index]: "loaded" }))
                }
                onError={() =>
                  setStatuses((prev) => ({ ...prev, [index]: "error" }))
                }
                preload={true}
                // placeholder="blur"
                // blurDataURL=""
              />
              {statuses[index] === "loading" && (
                <Skeleton className="absolute inset-0 w-full h-full" />
              )}
              {hasMore && index === 3 && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-bold text-2xl">
                  +{images.length - 4}
                </div>
              )}
            </div>
          </PhotoView>
        ))}
      </div>
    </PhotoProvider>
  );
}
