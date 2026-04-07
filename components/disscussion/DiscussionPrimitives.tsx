"use client";

import * as React from "react";

import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

export function DiscussionItem({
  className,
  ...props
}: React.ComponentProps<typeof AccordionItem>) {
  return (
    <AccordionItem
      className={cn(
        "relative mt-2 pl-4 before:absolute before:bottom-0 before:left-0 before:top-0 before:w-0.5 before:bg-gradient-to-b before:from-border before:via-border/60 before:to-border/40",
        className,
      )}
      {...props}
    />
  );
}

export function DiscussionContent({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div className={cn("flex", className)} {...props}>
      {children}
    </div>
  );
}

export function DiscussionExpand({
  children = "Show Replies",
  className,
  ...props
}: React.ComponentProps<typeof AccordionTrigger>) {
  return (
    <AccordionTrigger
      className={cn(
        "py-0.5 text-left text-xs font-medium text-muted-foreground hover:underline",
        className,
      )}
      {...props}
    >
      {children}
    </AccordionTrigger>
  );
}

export function DiscussionTitle({
  children,
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div className={cn("text-sm font-semibold", className)} {...props}>
      {children}
    </div>
  );
}

export function DiscussionBody({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div className={cn("text-sm leading-relaxed", className)} {...props}>
      {children}
    </div>
  );
}

export function DiscussionReplies({
  children,
  className,
  ...props
}: React.ComponentProps<typeof AccordionContent>) {
  return (
    <AccordionContent className={cn("pl-10 text-sm", className)} {...props}>
      {children}
    </AccordionContent>
  );
}
