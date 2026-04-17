import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const settingsContainerVariants = cva(
  "flex-1 w-full min-w-0 pb-20 md:max-w-150!",
  {
    variants: {
      padding: {
        default: "p-4",
        none: "p-0",
        sm: "p-2",
        lg: "p-6",
        xl: "p-8",
      },
    },
    defaultVariants: {
      padding: "default",
    },
  }
)

export interface SettingsContainerProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof settingsContainerVariants> {}

const SettingsContainer = React.forwardRef<HTMLDivElement, SettingsContainerProps>(
  ({ className, padding, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(settingsContainerVariants({ padding, className }))}
      {...props}
    />
  )
)
SettingsContainer.displayName = "SettingsContainer"

const settingsDescriptionVariants = cva(
  "text-muted-foreground",
  {
    variants: {
      size: {
        sm: "text-xs",
        default: "text-sm",
        lg: "text-base",
      },
      align: {
        left: "text-left",
        center: "text-center",
        right: "text-right",
      }
    },
    defaultVariants: {
      size: "default",
      align: "left",
    },
  }
)

export interface SettingsDescriptionProps
  extends React.HTMLAttributes<HTMLParagraphElement>,
    VariantProps<typeof settingsDescriptionVariants> {}

const SettingsDescription = React.forwardRef<HTMLParagraphElement, SettingsDescriptionProps>(
  ({ className, size, align, ...props }, ref) => (
    <p
      ref={ref}
      className={cn(settingsDescriptionVariants({ size, align, className }))}
      {...props}
    />
  )
)
SettingsDescription.displayName = "SettingsDescription"

const settingsListVariants = cva(
  "flex flex-col",
  {
    variants: {
      gap: {
        none: "gap-0",
        sm: "gap-1",
        default: "gap-2",
        md: "gap-4",
        lg: "gap-6",
      },
      margin: {
        none: "mt-0",
        sm: "mt-2",
        default: "mt-4",
        md: "mt-6",
        lg: "mt-8",
      }
    },
    defaultVariants: {
      gap: "default",
      margin: "default",
    },
  }
)

export interface SettingsListProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof settingsListVariants> {}

const SettingsList = React.forwardRef<HTMLDivElement, SettingsListProps>(
  ({ className, gap, margin, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(settingsListVariants({ gap, margin, className }))}
      {...props}
    />
  )
)
SettingsList.displayName = "SettingsList"

export { SettingsContainer, SettingsDescription, SettingsList }
