import { useQuery } from "@tanstack/react-query";
import { createDM } from "@/hooks/api/chat/queries";
import { initializeRealtimeClient } from "./realtimeClient";
import { localStorageService } from "@/lib/localStorage";

export function useChatHook(userId: string) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["private-chat-init", userId],
    queryFn: async () => {
      const currentUserId = localStorageService.getActiveUserId() ?? "";
      const room = await createDM({
        creator_id: currentUserId,
        recipient_id: userId,
      });
      await initializeRealtimeClient();
      return room;
    },
    enabled: !!userId,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: Infinity,
    retry: 1,
  });

  return {
    roomId: data?.room_id ?? null,
    isRealtimeReady: !!data && !isLoading && !error,
    realtimeError: error
      ? error instanceof Error
        ? error.message
        : "Failed to initialize chat"
      : null,
  };
}
