"use client";

import React, { useMemo, useId } from "react";

interface BlobShapeProps {
  size?: number;
  bumps?: number;
  variance?: number;

  // 🔥 new props
  border?: boolean;
  borderWidth?: number;
  borderColor?: string;

  className?: string;
  children?: React.ReactNode;
}

export function BlobShape({
  size = 200,
  bumps = 12,
  variance = 8,

  border = false,
  borderWidth = 2,
  borderColor = "#222",

  className,
  children,
}: BlobShapeProps) {
  const clipId = useId();

  const path = useMemo(() => {
    const points = 140; // smoother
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
      className={className}
      style={{
        width: size,
        height: size,
      }}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full">
        <defs>
          <clipPath id={clipId}>
            <path d={path} />
          </clipPath>

          <linearGradient id={`${clipId}-grad`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ff00cc" />
            <stop offset="100%" stopColor="#3333ff" />
          </linearGradient>
        </defs>

        {/* Blob fill */}
        <path d={path} fill={`url(#${clipId}-grad)`} />

        {/* Content */}
        {children && (
          <foreignObject
            x="0"
            y="0"
            width="100"
            height="100"
            clipPath={`url(#${clipId})`}
          >
            <div className="w-full h-full">{children}</div>
          </foreignObject>
        )}

        {/* 🔥 Border (important part) */}
        {border && (
          <path
            d={path}
            fill="none"
            stroke="hsl(var(--border))"
            strokeWidth={borderWidth}
            vectorEffect="non-scaling-stroke"
          />
        )}
      </svg>
    </div>
  );
}
