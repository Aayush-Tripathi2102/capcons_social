"use client";

import { ToastProvider } from "@/components/ui/toast";
import { ReactNode } from "react";
import { TooltipProvider } from "../ui/tooltip";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/hooks/reactQuery";
import { NotificationContainer } from "../notifications/notifications";
import { QueryErrorBoundary } from "../QuerySuspenseBoundary";
import { ThemeProvider as NextThemeProvider } from "next-themes";

export function RootProviders({ children }: { children: ReactNode }) {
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
            {children}
          </TooltipProvider>
        </QueryErrorBoundary>
      </NextThemeProvider>
    </QueryClientProvider>
  );
}
