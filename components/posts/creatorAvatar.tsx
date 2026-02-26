import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn, generateFallback } from "@/lib/utils";
import Link from "next/link";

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
  size,
  className,
  username,
}: CreatorAvatarProps) {
  const generatedFallback = generateFallback(name);
  return (
    <div className="flex gap-2">
      <Avatar
        className={cn(
          size === "sm" && "h-8 w-8",
          size === "md" && "h-10 w-10",
          size === "lg" && "h-12 w-12",
          className,
        )}
      >
        <AvatarImage src={src ?? generatedFallback} alt={alt} />
        <AvatarFallback>
          {generatedFallback || name.slice(0, 2).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className="flex flex-col">
        {username && (
          <span className="text-sm capitalize font-semibold text-zinc-900 dark:text-zinc-100">
            {username?.toLowerCase()}
          </span>
        )}
        <Link
          href={`/profile/${username}`}
          className=" text-xs  text-muted-foreground"
        >{`@${username}`}</Link>
      </div>
    </div>
  );
}
