import { cn } from "@/lib/utils";
import React from "react";

export default function ContainerLayout({
  header,
  leftChildren,
  rightChildren,
  className,
}: {
  header: React.ReactNode;
  leftChildren: React.ReactNode;
  rightChildren: React.ReactNode;
  className?: string;
}) {
  return (
    <div className="w-full flex-1 flex flex-row">
      <div
        className={cn(
          "bg-card max-w-150! w-full min-w-0  pb-20 min-h-svh",
          className,
        )}
      >
        {header}
        <div className="flex flex-col">{leftChildren}</div>
      </div>
      <div className="w-100 hidden md:block shrink-0  float-right  h-screen">
        {rightChildren}
      </div>
    </div>
  );
}
