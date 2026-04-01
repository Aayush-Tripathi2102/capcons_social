import { ImageOff } from "lucide-react";

export const ImageError = () => (
  <div className="absolute inset-0 z-5 flex flex-col items-center justify-center bg-muted/80 text-muted-foreground p-4 text-center backdrop-blur-sm">
    <ImageOff className="h-8 w-8 mb-2 opacity-50" />
    <span className="text-sm font-medium">Post media not available</span>
  </div>
);
