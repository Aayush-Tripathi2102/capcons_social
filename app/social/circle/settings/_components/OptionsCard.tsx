"use client";
import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";

const optionsCardVariants = cva(
  "flex w-full cursor-pointer items-center justify-between rounded-lg transition-colors",
  {
    variants: {
      padding: {
        default: "p-1.5",
        sm: "p-1",
        lg: "p-2",
        xl: "p-3",
      },
      hover: {
        default: "hover:bg-muted/50",
        none: "",
      },
      isActive: {
        true: "bg-muted",
        false: "",
      },
      isDanger: {
        true: "hover:bg-red-50 dark:hover:bg-red-950/30",
        false: "",
      },
    },
    defaultVariants: {
      padding: "default",
      hover: "default",
      isActive: false,
      isDanger: false,
    },
  }
);

export interface OptionsCardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof optionsCardVariants> {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  badge?: string;
  badgeVariant?: "red" | "green";
  href?: string;
}

export const OptionsCard = React.forwardRef<HTMLDivElement, OptionsCardProps>(
  (
    {
      title,
      description,
      icon,
      badge,
      badgeVariant,
      isActive,
      isDanger,
      href,
      className,
      padding,
      hover,
      ...props
    },
    ref
  ) => {
    const router = useRouter();
    return (
      <div
        ref={ref}
        className={cn(
          optionsCardVariants({ padding, hover, isActive, isDanger, className })
        )}
        onClick={(e) => {
          if (href) {
            router.push(href);
          }
          if (props.onClick) {
            props.onClick(e);
          }
        }}
        {...props}
      >
        <div className="flex items-center gap-3 w-full min-w-0">
          {icon && (
            <div
              className={cn(
                "shrink-0 text-muted-foreground",
                isDanger && "text-red-500",
                isActive && "text-foreground"
              )}
            >
              {icon}
            </div>
          )}
          <div className="flex flex-col items-start leading-tight min-w-0 flex-1">
            <div className="flex items-center gap-2 max-w-full">
              <p
                data-slot="title"
                className={cn(
                  "text-sm font-medium text-foreground truncate",
                  isDanger && "text-red-500",
                  isActive && "font-medium"
                )}
              >
                {title}
              </p>
              {badge && (
                <span
                  data-slot="badge"
                  className={cn(
                    "rounded-lg px-2 py-0.5 text-xs font-medium whitespace-nowrap shrink-0",
                    badgeVariant === "red" &&
                      "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-500",
                    badgeVariant === "green" &&
                      "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-500"
                  )}
                >
                  {badge}
                </span>
              )}
            </div>
            {description && (
              <p
                data-slot="description"
                className={cn(
                  "text-xs text-muted-foreground line-clamp-2 text-left ", // Added max-lines to description
                  isDanger && "text-red-500/80"
                )}
                title={description}
              >
                {description}
              </p>
            )}
          </div>
        </div>

        {!isDanger && (
          <ChevronRight className="size-4 shrink-0 text-muted-foreground opacity-50 ml-2" />
        )}
      </div>
    );
  }
);

OptionsCard.displayName = "OptionsCard";
