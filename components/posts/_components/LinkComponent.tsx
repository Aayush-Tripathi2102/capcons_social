import { Link2 } from "lucide-react";
import { MediaLink } from "./type";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function LinkComponent({
  link,
  className,
}: {
  link: MediaLink;
  className?: string;
}) {
  return (
    <Link
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "mt-3 rounded-2xl border border-border overflow-hidden flex flex-col hover:border-blue-400 transition-colors cursor-pointer block",
        className,
      )}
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
          <p
            data-link-domain="link-domain"
            className="text-xs text-muted-foreground flex items-center gap-1 mb-1"
          >
            <Link2 className="h-3 w-3" /> {link.domain}
          </p>
        )}
        {link.title && (
          <p
            data-link-title="link-title"
            className="text-sm font-bold leading-snug line-clamp-2"
          >
            {link.title}
          </p>
        )}
        {link.description && (
          <p
            data-link-description="link-description"
            className="text-xs text-muted-foreground mt-0.5 line-clamp-2"
          >
            {link.description}
          </p>
        )}
      </div>
    </Link>
  );
}
