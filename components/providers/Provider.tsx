"use client";

import { ToastProvider } from "@/components/ui/toast";
import { ReactNode, useEffect, useState } from "react";
import { TooltipProvider } from "../ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NotificationContainer } from "../notifications/notifications";
import { QueryErrorBoundary } from "../QuerySuspenseBoundary";
import { ThemeProvider as NextThemeProvider } from "next-themes";
import { useWorkspaceStore } from "@/lib/store/workspace-store";

export function RootProviders({ children }: { children: ReactNode }) {
  // Create a stable QueryClient with Next.js 16/React 19 friendly staleTime
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  const syncStore = useWorkspaceStore((state) => state.syncFromLocalStorage);

  useEffect(() => {
    // Sync Zustand store with localStorage on client mount
    syncStore();
  }, [syncStore]);

  return (
    <QueryClientProvider client={queryClient}>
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
    </QueryClientProvider>
  );
}
