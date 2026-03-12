import React, { useLayoutEffect } from "react";
import { redirect, usePathname, useRouter } from "next/navigation";
import { STEPS_ORDER } from "./steps";
import { useGetProfile } from "@/hooks/api/profile/queries";

type Props = Record<string, unknown>;

function ClientRedirect({ target }: { target: string }) {
  const router = useRouter();
  useLayoutEffect(() => {
    router.replace(target);
  }, [router, target]);

  return null;
}

export function withOnboardingGuard<T extends Props>(
  Component: React.ComponentType<T>,
) {
  return function Guarded(props: T) {
    const { data } = useGetProfile();
    const pathname = usePathname();

    const step = data?.onboarding_step ?? 0;

    const redirectMap: Record<number, string> = {
      0: STEPS_ORDER[1],
      1: STEPS_ORDER[3],
      2: STEPS_ORDER[1],
      3: STEPS_ORDER[4],
      4: STEPS_ORDER[5],
    };

    const target = redirectMap[step];

    if (target && pathname !== target) {
      if (typeof window === "undefined") {
        redirect(target);
      }

      return <ClientRedirect target={target} />;
    }

    return <Component {...props} />;
  };
}
