import { MutationCache, QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { createNotification } from "@/components/notifications/notifications";

import { UserConflictError, UserNotFoundError } from "@/lib/errors/notFound";

function resolveErrorMessage(error: unknown): string {
  if (
    error instanceof UserConflictError ||
    error instanceof UserNotFoundError
  ) {
    return error.message;
  }
  if (isAxiosError(error)) {
    const msg = error.response?.data?.message;
    if (msg) return msg.endsWith(".") ? msg : `${msg}.`;
  }
  if (error instanceof Error) return error.message;
  return "An unexpected error occurred.";
}

export const createQueryClient = () =>
  new QueryClient({
    mutationCache: new MutationCache({
      onError: (error, _variables, _context, mutation) => {
        if (mutation.meta?.disableGlobalErrorToast) {
          return;
        }

        let type: "error" | "warning" | "info" = "error";
        let title = "Something went wrong";

        if (error instanceof UserConflictError) {
          type = "info";
          title = "Account exists";
        } else if (error instanceof UserNotFoundError) {
          type = "warning";
          title = "User not found";
        }

        createNotification({
          type,
          title,
          text: resolveErrorMessage(error),
        });
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: 1,
      },
    },
  });

export const queryClient = createQueryClient();
