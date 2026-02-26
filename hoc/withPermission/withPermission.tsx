import { type ComponentType } from "react";
import { twMerge } from "tailwind-merge";
import type { Abilities, AbilityTuple, Generics, SubjectType } from "@casl/ability";
import { useOrgPermissions } from "@/context";
import type { TDashboardPermissions } from "@/context/OrgPermissionContext/types";

type Props<T extends Abilities> = (T extends AbilityTuple
  ? {
      action: T[0];
      subject: Extract<T[1], SubjectType>;
    }
  : {
      action: string;
      subject: string;
    }) & { className?: string; containerClassName?: string };

export const withDashboardPermission = <T extends object,J extends TDashboardPermissions>(
  Component: ComponentType<T>,
  { action, subject, className, containerClassName }: Props<Generics<J>["abilities"]>
) => {
  const HOC = (hocProps: T) => {
    const { permissions } = useOrgPermissions();

    if (!permissions || permissions.cannot(action, subject)) {
      return (
        <div
          className={twMerge(
            "container mx-auto z-999999 fixed inset-0 overflow-clip flex h-full items-center justify-center",
            containerClassName
          )}
        >
          <div
            className={twMerge(
              "flex items-end space-x-12 rounded-md bg-background text-foreground",
              className
            )}
          >
            <div>
              <svg 
                className="w-24 h-24" 
                fill="currentColor" 
                viewBox="0 0 24 24"
              >
                <path d="M18,8H17V6A5,5 0 0,0 12,1A5,5 0 0,0 7,6V8H6A2,2 0 0,0 4,10V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V10A2,2 0 0,0 18,8M12,3A3,3 0 0,1 15,6V8H9V6A3,3 0 0,1 12,3Z" />
              </svg>
            </div>
            <div>
              <div className="mb-2 text-4xl font-medium">Access Restricted</div>
              <p>
                Your role has limited permissions, please <br /> contact your admin to gain access
              </p>
            </div>
          </div>
        </div>
      );
    }

    return <Component {...hocProps} />;
  };

  HOC.displayName = `WithDashboardPermission(${Component.displayName || Component.name})`;
  return HOC;
};