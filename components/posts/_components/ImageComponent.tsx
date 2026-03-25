import { PhotoProvider, PhotoView } from "react-photo-view";
import "react-photo-view/dist/react-photo-view.css";
import { MediaImage } from "./type";

export function ImageComponent({ images }: { images: MediaImage[] }) {
  const count = Math.min(images.length, 4);
  const hasMore = images.length > 4;

  const gridClass =
    count === 2 ? "grid-cols-2" : count === 3 ? "grid-cols-2" : "grid-cols-2";
  if (!images?.length) return null;
  if (images.length === 1) {
    return (
      <PhotoProvider>
        <PhotoView key={images[0].url} src={images[0].url}>
          <div className="mt-3 max-w-fit overflow-hidden rounded-2xl border/10 border-border bg-muted">
            <img
              src={images[0].url}
              alt={images[0].alt ?? "Post image"}
              className="block h-auto max-h-120 w-full object-cover!"
            />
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
              <img
                src={img.url}
                alt={img.alt ?? `Image ${index + 1}`}
                className="w-full h-full object-cover hover:opacity-90 transition-opacity"
              />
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
