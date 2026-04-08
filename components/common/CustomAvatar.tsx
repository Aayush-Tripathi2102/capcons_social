import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export interface CustomAvatarProps {
  src?: string;
  fallback?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
  className?: string;
}

export function CustomAvatar({
  src,
  fallback,
  size = "md",
  className,
}: CustomAvatarProps) {
  const sizeClasses = {
    xs: "size-5 text-[10px]",
    sm: "size-6 text-xs",
    md: "size-8 text-sm",
    lg: "size-10 text-base",
    xl: "size-12 text-lg",
    "2xl": "size-16 text-xl",
  };

  const getFallbackChars = (name?: string) => {
    if (!name) return "U";
    const parts = name.split(" ").filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return parts[0][0].toUpperCase();
  };

  return (
    <Avatar className={cn(sizeClasses[size], className)}>
      <AvatarImage src={src} alt={fallback} className="object-cover" />
      <AvatarFallback className="bg-muted text-muted-foreground font-medium">
        {getFallbackChars(fallback)}
      </AvatarFallback>
    </Avatar>
  );
}
