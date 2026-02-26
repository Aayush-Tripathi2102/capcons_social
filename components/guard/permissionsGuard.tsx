"use client"
import { useOrgPermissions } from "@/context";
import { TDashboardPermissions } from "@/context/OrgPermissionContext/types";
import { cn } from "@/lib/utils";
import { BoundCanProps, Can } from "@casl/react";
import { FunctionComponent, ReactNode } from "react";
import { Tooltip, TooltipPopup, TooltipTrigger } from "@/components/ui/tooltip";


export const DashboardPermissionGuardBanner = () => {
  return (
    <div className="container mx-auto flex h-full items-center justify-center">
      <div className="flex items-end space-x-12 rounded-md bg-zinc-800 p-16 text-zinc-300">
        <div>
          <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24">
            <path d="M18,8H17V6A5,5 0 0,0 12,1A5,5 0 0,0 7,6V8H6A2,2 0 0,0 4,10V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V10A2,2 0 0,0 18,8M12,3A3,3 0 0,1 15,6V8H9V6A3,3 0 0,1 12,3Z" />
          </svg>
        </div>
        <div>
          <div className="mb-2 text-4xl font-medium">Access Restricted</div>
          <div className="text-sm">
            Your role has limited permissions, please <br /> contact your admin
            to gain access
          </div>
        </div>
      </div>
    </div>
  );
};

type PermissionDeniedBannerProps = {
  containerClassName?: string;
  className?: string;
  children?: ReactNode;
};

export const DashboardPermissionDeniedBanner = ({
  containerClassName,
  className,
  children,
}: PermissionDeniedBannerProps) => {
  return (
    <div
      className={cn(
        "container mx-auto flex h-full items-center justify-center",
        containerClassName
      )}
    >
      <div
        className={cn("rounded-md bg-zinc-800 p-16 text-zinc-300", className)}
      >
        <div className="flex items-end space-x-12">
          <div>
            <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24">
              <path d="M18,8H17V6A5,5 0 0,0 12,1A5,5 0 0,0 7,6V8H6A2,2 0 0,0 4,10V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V10A2,2 0 0,0 18,8M12,3A3,3 0 0,1 15,6V8H9V6A3,3 0 0,1 12,3Z" />
            </svg>
          </div>
          <div>
            <div className="mb-2 text-4xl font-medium">Access Restricted</div>
            {children || (
              <div className="text-sm">
                Your role has limited permissions, please <br /> contact your
                administrator to gain access
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

type DashboardPermissionCanProps = {
  label?: ReactNode;
  renderTooltip?: boolean;
  allowedLabel?: string;
  renderGuardBanner?: boolean;
} & BoundCanProps<TDashboardPermissions>;

export const CanAccess: FunctionComponent<DashboardPermissionCanProps> = ({
  label = "Access restricted",
  children,
  passThrough = true,
  renderTooltip,
  allowedLabel,
  renderGuardBanner,
  ...props
}) => {
  const { permissions } = useOrgPermissions();

  if (!permissions) {
    if (renderGuardBanner) {
      return <DashboardPermissionGuardBanner />;
    }

    return null;
  }

  return (
    <Can {...props} passThrough={true} ability={props.ability || permissions}>
      {(isAllowed, ability) => {
        const finalChild =
          typeof children === "function"
            ? children(isAllowed, ability as any)
            : children;

        if (!isAllowed && passThrough && renderTooltip) {
          return (
            <Tooltip>
              <TooltipTrigger>{finalChild}</TooltipTrigger>
              <TooltipPopup>
                {typeof label === "string" ? label : "Access Restricted"}
              </TooltipPopup>
            </Tooltip>
          );
        }

        if (isAllowed && renderTooltip && allowedLabel) {
          return (
            <Tooltip>
              <TooltipTrigger>{finalChild}</TooltipTrigger>
              <TooltipPopup title={allowedLabel}>{allowedLabel}</TooltipPopup>
            </Tooltip>
          );
        }

        if (!isAllowed && renderGuardBanner) {
          return <DashboardPermissionGuardBanner />;
        }

        if (!isAllowed) return null;

        return finalChild;
      }}
    </Can>
  );
};
