import { MutationCache, QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { createNotification } from "@/components/notifications/notifications";

function resolveErrorMessage(error: unknown): string {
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
      onError: (error) => {
        createNotification({
          type: "error",
          title: "Something went wrong",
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
