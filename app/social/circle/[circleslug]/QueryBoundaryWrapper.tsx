"use client";

import { QueryErrorBoundary } from "@/components/QuerySuspenseBoundary";

export default function QueryBoundaryWrapper({ children }: { children: React.ReactNode }) {
  return (
    <QueryErrorBoundary>
      {children}
    </QueryErrorBoundary>
  )
}
