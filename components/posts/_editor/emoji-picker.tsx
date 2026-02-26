"use client";

import {
  EmojiPicker as EmojiPickerRoot,
  EmojiPickerSearch,
  EmojiPickerContent,
} from "@/components/emojiPicker";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
}

export function EmojiPicker({ onSelect }: EmojiPickerProps) {
  return (
    <EmojiPickerRoot
      className="h-81.5 rounded-lg border! border-border! shadow-md"
      onEmojiSelect={({ emoji }) => {
        onSelect(emoji);
      }}
    >
      <EmojiPickerSearch />
      <EmojiPickerContent />
    </EmojiPickerRoot>
  );
}
