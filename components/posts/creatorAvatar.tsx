import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn, generateFallback } from "@/lib/utils";

interface CreatorAvatarProps {
  src?: string;
  alt: string;
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  username?: string;
}

export function CreatorAvatar({
  src,
  alt,
  name,
  size = "md",
  className,
  username,
}: CreatorAvatarProps) {
  const displayName = name.trim() || "You";
  const displayUsername = username?.trim();
  const generatedFallback = generateFallback(displayName);

  return (
    <div className="flex min-w-0 items-center gap-2">
      <Avatar
        className={cn(
          size === "sm" && "h-8 w-8",
          size === "md" && "h-10 w-10",
          size === "lg" && "h-12 w-12",
          className,
        )}
      >
        <AvatarImage src={src || generatedFallback} alt={alt} />
        <AvatarFallback>{displayName.slice(0, 2).toUpperCase()}</AvatarFallback>
      </Avatar>
      <div className="flex w-28 min-w-0 flex-col justify-center sm:w-32">
        <span className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          {displayName}
        </span>
        <span
          className={cn(
            "min-h-4 truncate text-xs text-muted-foreground",
            !displayUsername && "text-transparent",
          )}
        >
          @{displayUsername || "username"}
        </span>
      </div>
    </div>
  );
}
