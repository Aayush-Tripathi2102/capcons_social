"use client";
import type React from "react";
import type { ReactNode } from "react";
import { toast, Toaster, ToasterProps } from "sonner";
import {
  CheckCircle,
  Info,
  AlertTriangle,
  XCircle,
  X,
  MousePointer,
} from "lucide-react";
import { HiOutlineSparkles } from "react-icons/hi2";

type NotificationType = "success" | "info" | "warning" | "error" | "action";

export type TNotification = {
  type: NotificationType;
  title?: string;
  text?: ReactNode;
  actions?: { label: string; onClick: () => void }[];
  onClose?: () => void;
  position?: ToasterProps["position"];
};

const typeConfig: Record<
  NotificationType,
  {
    icon: React.ElementType;
    color: string;
    defaultTitle: string;
    defaultText: string;
  }
> = {
  success: {
    icon: CheckCircle,
    color: "text-success",
    defaultTitle: "Action completed",
    defaultText:
      "Your request was successfully processed. Everything looks good and no further action is required.",
  },
  info: {
    icon: Info,
    color: "text-primary",
    defaultTitle: "Heads up",
    defaultText:
      "Here’s something useful to know. This message contains helpful information for your next steps.",
  },
  warning: {
    icon: AlertTriangle,
    color: "text-warning",
    defaultTitle: "Check this",
    defaultText:
      "Something may need your attention. Please review the details and confirm before continuing.",
  },
  error: {
    icon: XCircle,
    color: "text-destructive",
    defaultTitle: "Something went wrong",
    defaultText:
      "We couldn’t complete your request. Try again or contact support if the issue keeps happening.",
  },
  action: {
    icon: MousePointer,
    color: "text-primary",
    defaultTitle: "Did you want to update the variant",
    defaultText: "By clicking on submit you can update this product variant",
  },
};

const NotificationContent = (
  t: string | number,
  { type, title, text, actions }: TNotification,
) => {
  const { icon: Icon, color, defaultTitle, defaultText } = typeConfig[type];

  return (
    <div className="bg-background border border-border rounded-xl p-3 shadow-lg sm:min-w-[400px] relative">
      <button
        onClick={() => toast.dismiss(t)}
        className="absolute top-3 right-3 text-muted-foreground hover:text-foreground transition-colors"
      >
        <X size={14} />
      </button>

      <div className="flex items-start gap-3">
        <Icon className={`${color} mt-0.5`} size={14} />
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-foreground text-sm font-normal flex items-center gap-1">
              <HiOutlineSparkles /> {title || defaultTitle}
            </span>
          </div>

          <p className="text-muted-foreground text-xs/5 mb-3 line-clamp-3">
            {text || defaultText}
          </p>

          {actions && actions.length > 0 && (
            <div className="flex gap-2">
              {actions.map((action, i) => (
                <button
                  key={`action-${i.toString()}`}
                  onClick={action.onClick}
                  className="border border-input text-foreground text-xs rounded-md px-2 py-1 hover:bg-accent hover:text-accent-foreground transition-colors"
                >
                  {action.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const createNotification = (props: TNotification) => {
  return toast.custom((t) => NotificationContent(t, props), {
    duration: props.type === "action" ? Infinity : 3000,
    position: props.position ?? "top-right",
  });
};

const NotificationContainer = () => (
  <Toaster
    position="top-right"
    toastOptions={{
      classNames: {
        toast: "border-0 bg-transparent p-0",
      },
    }}
    richColors={false}
  />
);

export { createNotification, NotificationContainer };
