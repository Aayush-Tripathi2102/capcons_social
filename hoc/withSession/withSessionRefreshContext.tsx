// "use client";
// import { ComponentType } from "react";
// import { useSuspenseQuery } from "@tanstack/react-query";
// import { dashboardSession } from "@/hooks/api/auth/queries";
// import { dashboardSessionRefresh } from "@/hooks/api/auth/server-query";
// import { useOrganizationConfig } from "@/context/OrgInfo/OrgInformationContext";
// import { useCurrentActiveCircleListContext } from "@/context/CurrentActiveCircleListContext/CurrentActiveCircleListContext";

// type ProtectedProps = {
//   className?: string;
//   containerClassName?: string;
// };

// export function withProtectedRoute<T extends object>(
//   Component: ComponentType<T>,
//   { className, containerClassName }: ProtectedProps = {}
// ) {
//   const HOC = (hocProps: T) => {
//       if (process.env.NEXT_PHASE === "phase-production-build") {
//     return <Component {...hocProps} />;
//   }
//     const session = useSuspenseQuery({
//       queryKey: dashboardSession.sessionConfig(),
//       queryFn: dashboardSessionRefresh,
//     });
//     useOrganizationConfig();
//     useCurrentActiveCircleListContext();
//     return <Component {...hocProps} />;
//   };

//   HOC.displayName = `WithProtectedRoute(${
//     Component.displayName || Component.name
//   })`;

//   return HOC;
// }
