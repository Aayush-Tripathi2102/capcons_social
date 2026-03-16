import { PostMediaType } from "@/components/posts/_components/type";

export function getMediaType(url: string | undefined | null): PostMediaType | undefined {
  if (!url) return undefined;
  
  try {
    const parsedUrl = new URL(url);
    const pathname = parsedUrl.pathname.toLowerCase();
    
    if (/\.(jpeg|jpg|gif|png|webp|svg|heic|bmp)$/i.test(pathname)) return "image";
    if (/\.(mp4|mov|avi|wmv|flv|mkv|webm)$/i.test(pathname)) return "video";
    if (/\.(mp3|wav|ogg|m4a|aac|flac)$/i.test(pathname)) return "audio";
    if (/\.(pdf|doc|docx|xls|xlsx|ppt|pptx|txt|csv|rtf)$/i.test(pathname)) return "doc";
    return "link";
  } catch {
    const lowerUrl = url.toLowerCase();
    const rawPathname = lowerUrl.split('?')[0].split('#')[0];

    if (/\.(jpeg|jpg|gif|png|webp|svg|heic|bmp)$/i.test(rawPathname)) return "image";
    if (/\.(mp4|mov|avi|wmv|flv|mkv|webm)$/i.test(rawPathname)) return "video";
    if (/\.(mp3|wav|ogg|m4a|aac|flac)$/i.test(rawPathname)) return "audio";
    if (/\.(pdf|doc|docx|xls|xlsx|ppt|pptx|txt|csv|rtf)$/i.test(rawPathname)) return "doc";
    return "link";
  }
}