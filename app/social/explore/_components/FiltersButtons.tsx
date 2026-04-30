import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import React from "react";

interface FiltersButtonsProps {
  label: string;
  value: string;
  selectedFilter: string;
  onSelect: (value: string) => void;
}

export function FiltersButtons({
  label,
  value,
  selectedFilter,
  onSelect,
}: FiltersButtonsProps) {
  const isSelected = selectedFilter === value;

  if (isSelected) {
    return (
      <Button
        size="xs"
        variant="default"
        className="shrink-0 rounded-md! h-auto! px-3! py-1! text-xs! font-normal!"
        onClick={() => onSelect(value)}
      >
        {label}
      </Button>
    );
  }

  return (
    <div
      onClick={() => onSelect(value)}
      className="shrink-0 cursor-pointer rounded-md! p-px"
      style={{
        background: "linear-gradient(85deg, var(--primary), var(--border))",
      }}
    >
      <div className="rounded-md! bg-background px-3 py-1 text-xs text-foreground whitespace-nowrap">
        {label}
      </div>
    </div>
  );
}
