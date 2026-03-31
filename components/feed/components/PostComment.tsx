import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { useGetProfile } from "@/hooks/api";
import { cn, generateFallback } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowUp } from "lucide-react";
import { memo } from "react";

function PostComment({
  className,
  inputClassName,
  buttonClassName,
}: {
  className?: string;
  inputClassName?: string;
  buttonClassName?: string;
}) {
  const { data: profileData, isLoading } = useGetProfile();
  const generatedFallback = generateFallback(profileData?.name || "");

  return (
    <InputGroup className={className}>
      <InputGroupInput
        aria-label="Post your comment"
        placeholder="Post your comment"
        type="text"
        className={cn("text-xs sm:text-sm *:[input]:text-xs", inputClassName)}
      />
      <InputGroupAddon align="inline-start" className="py-1 -ms-1!">
        {isLoading ? (
          <Skeleton className="size-8 rounded-full" />
        ) : (
          <Avatar>
            <AvatarImage
              src={profileData?.profile_picture || generatedFallback}
              alt={profileData?.name || ""}
            />
            <AvatarFallback>
              {profileData?.name?.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        )}
      </InputGroupAddon>
      <InputGroupAddon align="inline-end" className="py-1 -ms-1!">
        <Button size="icon-sm" className={buttonClassName}>
          <ArrowUp className="size-4" />
        </Button>
      </InputGroupAddon>
    </InputGroup>
  );
}

export default memo(PostComment);
