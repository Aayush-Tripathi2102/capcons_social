import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useGetProfile } from "@/hooks/api";
import { cn, generateFallback } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowUp, Smile } from "lucide-react";
import { memo, useRef, useState } from "react";
import { EmojiPicker } from "@/components/posts/_editor";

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
  const [isEmojiOpen, setIsEmojiOpen] = useState(false);
  const [comment, setComment] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  /** Insert emoji at the current cursor position in the input */
  const handleEmojiSelect = (emoji: string) => {
    const input = inputRef.current;
    if (!input) {
      setComment((prev) => prev + emoji);
      setIsEmojiOpen(false);
      return;
    }
    const start = input.selectionStart ?? comment.length;
    const end = input.selectionEnd ?? comment.length;
    const next = comment.slice(0, start) + emoji + comment.slice(end);
    setComment(next);
    setIsEmojiOpen(false);
    // Restore focus + move cursor after the inserted emoji
    requestAnimationFrame(() => {
      input.focus();
      const cursor = start + emoji.length;
      input.setSelectionRange(cursor, cursor);
    });
  };

  return (
    <InputGroup
      className={cn("shadow-none! gap-0! before:shadow-none!", className)}
    >
      <InputGroupInput
        ref={inputRef}
        aria-label="Post your comment"
        placeholder="Post your comment"
        type="text"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        className={cn("text-xs sm:text-sm *:[input]:text-xs", inputClassName)}
      />
      <InputGroupAddon align="inline-start" className="py-1 gap-0! -ms-1!">
        {isLoading ? (
          <Skeleton className="size-8 rounded-full" />
        ) : (
          <Avatar className={"border border-border"}>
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
      <InputGroupAddon align="inline-end" className="py-1 gap-1 -translate-x-1!">
        <Popover open={isEmojiOpen} onOpenChange={setIsEmojiOpen}>
          <PopoverTrigger
            render={
              <Button
                size={"icon-sm"}
                variant={"outline"}
                aria-label="Open emoji picker"
                className="flex items-center justify-center size-7 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              >
                <Smile className="size-4" />
              </Button>
            }
          />
          <PopoverContent side="top" align="end" sideOffset={6} className="p-0!">
            <EmojiPicker onSelect={handleEmojiSelect} />
          </PopoverContent>
        </Popover>
        <Button size="icon-sm" className={buttonClassName}>
          <ArrowUp className="size-4" />
        </Button>
      </InputGroupAddon>
    </InputGroup>
  );
}

export default memo(PostComment);
