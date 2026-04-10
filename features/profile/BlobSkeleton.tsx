"use client";

import React, { useMemo } from "react";
import { cn } from "@/lib/utils";

interface BlobSkeletonProps {
  size?: number;
  bumps?: number;
  variance?: number;
  className?: string;
}

export function BlobSkeleton({
  size = 200,
  bumps = 12,
  variance = 8,
  className,
}: BlobSkeletonProps) {
  const path = useMemo(() => {
    const points = 140;
    const radius = 40;
    const center = 50;

    let d = "";

    for (let i = 0; i <= points; i++) {
      const angle = (i / points) * Math.PI * 2;
      const r = radius + variance * Math.sin(bumps * angle);

      const x = center + r * Math.cos(angle);
      const y = center + r * Math.sin(angle);

      if (i === 0) d += `M ${x} ${y}`;
      else d += ` L ${x} ${y}`;
    }

    d += " Z";
    return d;
  }, [bumps, variance]);

  return (
    <div
      className={cn("animate-pulse", className)}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full">
        <defs>
          {/* shimmer gradient */}
          <linearGradient id="skeleton-gradient">
            <stop offset="0%" stopColor="#e5e7eb" />
            <stop offset="50%" stopColor="#f3f4f6" />
            <stop offset="100%" stopColor="#e5e7eb" />
          </linearGradient>
        </defs>

        <path d={path} fill="url(#skeleton-gradient)" />
      </svg>
    </div>
  );
}
