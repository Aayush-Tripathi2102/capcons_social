import { Link2 } from "lucide-react";
import { MediaLink } from "./type";
import Link from "next/link";

export function LinkComponent({ link }: { link: MediaLink }) {
  return (
    <Link
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-3 rounded-2xl border border-border overflow-hidden flex flex-col hover:border-blue-400 transition-colors cursor-pointer block"
    >
      {link.thumbnail && (
        <img
          src={link.thumbnail}
          alt="Link preview"
          className="w-full max-h-[200px] object-cover"
        />
      )}
      <div className="p-3">
        {link.domain && (
          <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
            <Link2 className="h-3 w-3" /> {link.domain}
          </p>
        )}
        {link.title && (
          <p className="text-sm font-bold leading-snug line-clamp-2">
            {link.title}
          </p>
        )}
        {link.description && (
          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
            {link.description}
          </p>
        )}
      </div>
    </Link>
  );
}
