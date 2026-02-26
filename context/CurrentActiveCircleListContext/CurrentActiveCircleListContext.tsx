import {
  circleQueryKeys,
  fetchMiniCircles,
  fetchUserCircleIds,
} from "@/hooks/api/circles/queries";
import { useWorkspaceStore } from "@/hooks/store/store";
import { localStorageService } from "@/lib/localStorage";
import { useSuspenseQuery } from "@tanstack/react-query";

export const useCurrentActiveCircleListContext = () => {
  const { data } = useSuspenseQuery({
    queryKey: circleQueryKeys.getUserCircleIds(),
    queryFn: fetchUserCircleIds,
    select: (data) => {
      const activeCircle = localStorageService.getActiveWorkspaceId();
      if (activeCircle) {
        return data;
      }
      localStorageService.setActiveWorkspaceId(data[0]?.circle_id ?? "");
      useWorkspaceStore.getState().setActiveWorkspace(data[0].circle_id);
      return data;
    },
  });

  useSuspenseQuery({
    queryKey: circleQueryKeys.getMiniCircles(
      data.map((item) => item.circle_id),
    ),
    queryFn: async () => {
      return fetchMiniCircles(data.map((item) => item.circle_id));
    },
    select: (data) => {
      const CIRCLE_DATA = data.map((item) => item);
      useWorkspaceStore.getState().setMultipleWorkspaces(CIRCLE_DATA);
      return data;
    },
  });
};
