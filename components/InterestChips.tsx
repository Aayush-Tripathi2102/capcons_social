"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import { FaCarrot } from "react-icons/fa6";

export interface InterestChipProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "onChange"
> {
  /** The interest label */
  label: string;
  /** Whether this chip is currently selected */
  selected?: boolean;
  /** Callback when the chip selection changes */
  onSelectedChange?: (selected: boolean) => void;
  /** Optional emoji or icon to show before the label */
  icon?: React.ReactNode;
  /** Visual size variant */
  size?: "sm" | "default" | "lg";
  /** aria-invalid for form error states */
  "aria-invalid"?: boolean | "true" | "false";
}

const sizeClasses = {
  sm: "h-7 px-2.5 text-xs gap-1.5",
  default: "h-8 px-3 text-xs gap-2",
  lg: "h-9 px-3.5 text-sm gap-2",
};

/**
 * InterestChip — a toggleable pill/chip input for interest selection.
 *
 * Follows composite-UI patterns:
 * - Controlled via `selected` + `onSelectedChange` (mirrors Checkbox / Switch API)
 * - Works standalone or inside a form field
 * - Fully keyboard-accessible (role="checkbox", Space/Enter toggles)
 * - Supports aria-invalid for validation states
 */
export const InterestChip = React.forwardRef<
  HTMLButtonElement,
  InterestChipProps
>(
  (
    {
      label,
      selected = false,
      onSelectedChange,
      icon,
      size = "default",
      className,
      disabled,
      onClick,
      "aria-invalid": ariaInvalid,
      ...props
    },
    ref,
  ) => {
    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e);
      if (!disabled) onSelectedChange?.(!selected);
    };

    return (
      <button
        ref={ref}
        type="button"
        role="checkbox"
        aria-checked={selected}
        aria-disabled={disabled}
        aria-invalid={ariaInvalid}
        disabled={disabled}
        onClick={handleClick}
        data-selected={selected || undefined}
        data-invalid={
          ariaInvalid === "true" || ariaInvalid === true || undefined
        }
        className={cn(
          // Base
          "flex min-w-0 flex-col items-center h-25! gap-2! justify-start rounded-md border font-medium",
          "transition-all duration-150 ease-out",
          "select-none cursor-pointer outline-none",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
          // Unselected state
          "border-input bg-background text-muted-foreground",
          "hover:border-foreground/30 hover:text-foreground hover:bg-accent",
          // Selected state (via data-selected)
          "data-selected:border-primary data-selected:bg-primary data-selected:text-white!",
          "data-selected:hover:bg-primary/80",
          // Invalid state
          "data-invalid:border-destructive data-invalid:text-destructive",
          // Disabled
          "disabled:opacity-50 disabled:cursor-not-allowed",
          sizeClasses[size],
          className,
        )}
        {...props}
      >
        {icon && (
          <span className="shrink-0 leading-none mt-6 mb-2" aria-hidden>
            {icon}
          </span>
        )}
        <span className="text-center break-words  leading-tight line-clamp-2">
          {label}
        </span>
        {/* {selected && (
          <Check
            className="shrink-0 opacity-90"
            size={size === "sm" ? 11 : size === "lg" ? 14 : 12}
            aria-hidden
          />
        )} */}
      </button>
    );
  },
);
InterestChip.displayName = "InterestChip";

export interface InterestChipGroupProps {
  /** All available interests */
  interests: Array<{ _id: string; name: string; slug: string }>;
  /** Currently selected slugs */
  value?: string[];
  /** Fired whenever selection changes */
  onChange?: (selectedSlugs: string[]) => void;
  /** Minimum required selections (for validation display) */
  min?: number;
  /** Maximum allowed selections */
  max?: number;
  size?: InterestChipProps["size"];
  disabled?: boolean;
  "aria-invalid"?: boolean | "true" | "false";
  className?: string;
}

export function InterestChipGroup({
  interests,
  value = [],
  onChange,
  min,
  max,
  size,
  disabled,
  "aria-invalid": ariaInvalid,
  className,
}: InterestChipGroupProps) {
  const selectedSet = new Set(value);

  const handleToggle = (slug: string, nextSelected: boolean) => {
    if (nextSelected) {
      if (max !== undefined && selectedSet.size >= max) return; // cap reached
      onChange?.([...value, slug]);
    } else {
      onChange?.(value.filter((s) => s !== slug));
    }
  };

  return (
    <div
      role="group"
      aria-label="Interest selection"
      className={cn("grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2 auto-rows-fr w-full items-center", className)}
    >
      {interests.map((interest) => (
        <InterestChip
          key={interest._id}
          label={interest.name}
          selected={selectedSet.has(interest.slug)}
          onSelectedChange={(next) => handleToggle(interest.slug, next)}
          size={size}
          disabled={
            disabled ||
            (!selectedSet.has(interest.slug) &&
              max !== undefined &&
              selectedSet.size >= max)
          }
          icon={<FaCarrot className="size-4" />}
          aria-invalid={ariaInvalid}
        />
      ))}
    </div>
  );
}
