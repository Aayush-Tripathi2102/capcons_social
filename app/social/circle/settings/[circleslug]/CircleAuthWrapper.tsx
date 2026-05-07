"use client";

import { useGetUserCircles } from "@/hooks/api/circles/queries";

export default function CircleAuthWrapper({
  circleslug,
  children,
}: {
  circleslug: string;
  children: React.ReactNode;
}) {
  const { data: circles } = useGetUserCircles();

  const circleList =
    circles
      ?.map((circle) => circle.circleData?.slug)
      .filter((slug): slug is string => Boolean(slug)) ?? [];

  console.log(circleList, circleslug);

  const isAuthorized = circleList.includes(circleslug);

  if (!isAuthorized) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="rounded-xl border p-8 text-center shadow-lg">
          <h1 className="text-2xl font-bold">
            You are not part of this circle
          </h1>
          <p className="mt-2 text-gray-500">Access denied for this circle.</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
