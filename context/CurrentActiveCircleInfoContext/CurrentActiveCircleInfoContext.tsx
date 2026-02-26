import { useWorkspaceStore } from "@/hooks/store/store";
import { useSuspenseQuery } from "@tanstack/react-query";
import { circleQueryKeys, fetchMiniCircles } from "@/hooks/api/circles/queries";

export const useCurrentActiveCircleInfoContext = () => {
  const ActiveCircleId = useWorkspaceStore.getState().activeWorkspace;

  return useSuspenseQuery({
    queryKey: circleQueryKeys.getMiniCircles([ActiveCircleId ?? ""]),
    queryFn: async () => {
      if (!ActiveCircleId) {
        throw new Error("No Circle Found");
      }
      return fetchMiniCircles([ActiveCircleId]);
    },
  });
};
