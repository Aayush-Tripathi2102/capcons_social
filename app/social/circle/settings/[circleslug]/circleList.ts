import { useGetUserCircles } from "@/hooks/api/circles/queries";

export const getCircleSlugs = () => {
  const { data: circles } = useGetUserCircles();

  const list =
    circles
      ?.map((circle) => circle.circleData?.slug)
      .filter((slug): slug is string => Boolean(slug)) ?? [];

  return list;
};
