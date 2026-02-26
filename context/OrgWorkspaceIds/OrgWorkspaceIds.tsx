import { useSuspenseQuery } from "@tanstack/react-query";
import { circleQueryKeys } from "@/hooks/api";
import { fetchMiniCircles } from "@/hooks/api/circles/queries";

export const useWorkspaceList = ({ CircleList }: { CircleList: string[] }) => {
  const circleIds = CircleList?.filter(Boolean) ?? [];

  if (circleIds.length === 0) {
    return [];
  }

  const { data: workspaceList } = useSuspenseQuery({
    queryKey: circleQueryKeys.getMiniCircles(circleIds),
    queryFn: () => fetchMiniCircles(circleIds),
    staleTime: Infinity,
    select: (circleInfoList) => {
      const circleInfoMap = new Map(
        circleInfoList.map((circle) => [circle.circle_id, circle]),
      );

      return CircleList.map((userCircle) => {
        const circleInfo = circleInfoMap.get(userCircle);
        if (!circleInfo) return null;

        return {
          circle_id: circleInfo.circle_id,
          circle_name: circleInfo.circle_name,
          logo_url: circleInfo.logo_url,
          dark_logo_url: circleInfo.dark_logo_url,
        };
      }).filter(Boolean);
    },
  });

  return workspaceList;
};
