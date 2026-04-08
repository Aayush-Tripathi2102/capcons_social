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
import { useCreateComment, useGetProfile } from "@/hooks/api";
import { cn, generateFallback } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowUp, Smile } from "lucide-react";
import { memo, useRef, useState } from "react";
import { EmojiPicker } from "@/components/posts/_editor";
import { PostData } from "../type";

function PostComment({
  className,
  inputClassName,
  buttonClassName,
  data,
}: {
  className?: string;
  inputClassName?: string;
  buttonClassName?: string;
  data: PostData;
}) {
  const { id } = data;
  const { data: profileData, isLoading } = useGetProfile();
  const [comment, setComment] = useState("");
  const { mutateAsync: createComment } = useCreateComment();
  const generatedFallback = generateFallback(profileData?.name || "");
  const [isEmojiOpen, setIsEmojiOpen] = useState(false);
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

  const handleSubmit = () => {
    if (!comment.trim()) return;
    createComment({
      target_type: "post",
      target_id: id || "",
      content: comment,
    });
    setComment("");
  };

  return (
    <InputGroup
      onClick={(e) => e.stopPropagation()}
      className={cn(
        "shadow-none! gap-0! before:shadow-none! ring-0! focus-visible:ring-0! focus-visible:border-none! has-focus-visible:border-border!",
        className,
      )}
    >
      <InputGroupInput
        ref={inputRef}
        aria-label="Post your comment"
        placeholder="Post your comment"
        type="text"
        size={"sm"}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
          }
        }}
        autoFocus
        className={cn(
          "text-sm font-medium *:[input]:text-sm *:[input]:font-medium",
          inputClassName,
        )}
      />
      <InputGroupAddon
        align="inline-start"
        className="py-1 gap-0! translate-x-.5!"
      >
        {isLoading ? (
          <Skeleton className="size-6 rounded-full" />
        ) : (
          <Avatar className={"border border-border size-6"}>
            <AvatarImage
              src={profileData?.profile_picture || generatedFallback}
              alt={profileData?.name || ""}
            />
            <AvatarFallback className={"text-center w-full h-full p-4"}>
              {profileData?.name?.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        )}
      </InputGroupAddon>
      <InputGroupAddon
        align="inline-end"
        className="py-1 gap-1 -translate-x-1!"
      >
        <Popover open={isEmojiOpen} onOpenChange={setIsEmojiOpen}>
          <PopoverTrigger
            render={
              <Button
                size={"icon-sm"}
                variant={"outline"}
                aria-label="Open emoji picker"
              >
                <Smile className="size-4" />
              </Button>
            }
          />
          <PopoverContent side="top" align="end" className="p-0!">
            <EmojiPicker onSelect={handleEmojiSelect} />
          </PopoverContent>
        </Popover>
        <Button
          onClick={handleSubmit}
          size="icon-sm"
          className={buttonClassName}
        >
          <ArrowUp className="size-4" />
        </Button>
      </InputGroupAddon>
    </InputGroup>
  );
}


export default memo(PostComment);
