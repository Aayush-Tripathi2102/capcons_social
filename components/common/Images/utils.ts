import { MediaImage } from "@/components/posts/_components/type";

export const getGridClass = (images: MediaImage[]) => {
  const count = images.length;
  if (count === 1) return "flex justify-start";
  return "grid grid-cols-2 gap-0.5";
};

export const getItemClass = (index: number, images: MediaImage[]) => {
  const count = images.length;
  const isSingle = count === 1;

  const colSpanClass = "";
  let rowSpanClass = "";

  if (count === 3 && index === 0) {
    // Default to a left-heavy masonry block without knowing dimensions
    rowSpanClass = "row-span-2";
  }

  return `
      relative overflow-hidden
      ${!isSingle ? "cursor-zoom-in" : ""}
      ${colSpanClass}
      ${rowSpanClass}
      ${index > 3 ? "hidden" : ""}
    `.trim();
};

export const getAspectRatio = (index: number, images: MediaImage[]) => {
  const count = images.length;

  if (count === 1) return "auto";

  if (count === 2) {
    return "3/4";
  }

  if (count === 3) {
    if (index === 0) {
      return "3/4";
    }
    return "3/2";
  }

  return "1/1";
};

export const updateStatus = (
  index: number,
  status: "loading" | "loaded" | "error",
  setStatuses: React.Dispatch<
    React.SetStateAction<("loading" | "loaded" | "error")[]>
  >,
) => {
  setStatuses((prev) => {
    if (prev[index] === status) return prev;
    const next = [...prev];
    next[index] = status;
    return next;
  });
};
