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
    <>
      <div className={cn("flex-1 bg-card w-150 pb-20 min-h-svh", className)}>
        {header}
        <div className="flex flex-col">{leftChildren}</div>
      </div>
      <div className="w-100 hidden md:block shrink-0  float-right  h-screen">
        {rightChildren}
      </div>
    </>
  );
}
