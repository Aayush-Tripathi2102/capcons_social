"use client";

import { ToastProvider } from "@/components/ui/toast";
import { ReactNode, useEffect, useState } from "react";
import { TooltipProvider } from "../ui/tooltip";
import { QueryClientProvider } from "@tanstack/react-query";
import { NotificationContainer } from "../notifications/notifications";
import { QueryErrorBoundary } from "../QuerySuspenseBoundary";
import { ThemeProvider as NextThemeProvider } from "next-themes";
import { useWorkspaceStore } from "@/lib/store/workspace-store";
import { createQueryClient } from "@/hooks/reactQuery";
import { NuqsAdapter } from "nuqs/adapters/next/app";

export function RootProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => createQueryClient());

  const syncStore = useWorkspaceStore((state) => state.syncFromLocalStorage);

  useEffect(() => {
    syncStore();
  }, [syncStore]);

  return (
    <QueryClientProvider client={queryClient}>
      <NuqsAdapter>
        <NextThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <QueryErrorBoundary>
            <TooltipProvider delay={0}>
              <NotificationContainer />
              <ToastProvider>{children}</ToastProvider>
            </TooltipProvider>
          </QueryErrorBoundary>
        </NextThemeProvider>
      </NuqsAdapter>
    </QueryClientProvider>
  );
}
