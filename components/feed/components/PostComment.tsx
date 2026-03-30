import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { cn } from "@/lib/utils";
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
  return (
    <InputGroup className={className}>
      <InputGroupInput
        aria-label="Post your comment"
        placeholder="Post your comment"
        type="text"
        className={cn("text-xs sm:text-sm *:[input]:text-xs", inputClassName)}
      />
      <InputGroupAddon align="inline-end" className="py-1 -ms-1!">
        <Button size="icon-sm" className={buttonClassName}>
          <ArrowUp className="size-4" />
        </Button>
      </InputGroupAddon>
    </InputGroup>
  );
}

export default memo(PostComment);
