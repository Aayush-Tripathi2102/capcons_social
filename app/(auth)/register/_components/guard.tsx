"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { STEPS_ORDER } from "./steps";
import { useGetProfile } from "@/hooks/api/profile/queries";
import Loading from "@/app/social/loading";

type Props = Record<string, unknown>;
const COMPLETED_ONBOARDING_ROUTE = STEPS_ORDER[4] ?? "/social";
const STEP_REDIRECTS: Partial<Record<number, string>> = {
  0: STEPS_ORDER[1],
  1: STEPS_ORDER[3],
  2: STEPS_ORDER[1],
};
const ONBOARDING_ROUTES = new Set<string>([
  STEPS_ORDER[1],
  STEPS_ORDER[2],
  STEPS_ORDER[3],
  "/register/gender",
]);

function normalizePathname(pathname: string | null) {
  if (!pathname) {
    return "/";
  }

  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }

  return pathname;
}

function getRedirectTarget(step: number, pathname: string) {
  const isOnboardingRoute = ONBOARDING_ROUTES.has(pathname);
  const requiredRoute = STEP_REDIRECTS[step];

  if (isOnboardingRoute) {
    return requiredRoute ? null : COMPLETED_ONBOARDING_ROUTE;
  }

  if (requiredRoute) {
    return pathname === requiredRoute ? null : requiredRoute;
  }

  return null;
}

function ClientRedirect({ target }: { target: string }) {
  const router = useRouter();

  useEffect(() => {
    router.replace(target);
  }, [router, target]);

  return <Loading />;
}

function OnboardingGuardContent({
  allowMissingProfile,
  children,
}: {
  allowMissingProfile?: boolean;
  children: React.ReactNode;
}) {
  const { data, isFetching, isLoading } = useGetProfile();
  const pathname = normalizePathname(usePathname());

  if ((isLoading || isFetching) && !data) {
    return <Loading />;
  }

  if (!data) {
    return allowMissingProfile ? <>{children}</> : <Loading />;
  }

  const target = getRedirectTarget(data.onboarding_step ?? 0, pathname);

  if (target) {
    return <ClientRedirect target={target} />;
  }

  return <>{children}</>;
}

export function OnboardingRouteGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <OnboardingGuardContent allowMissingProfile>
      {children}
    </OnboardingGuardContent>
  );
}

export function withOnboardingGuard<T extends Props>(
  Component: React.ComponentType<T>,
) {
  return function Guarded(props: T) {
    return (
      <OnboardingGuardContent>
        <Component {...props} />
      </OnboardingGuardContent>
    );
  };
}
