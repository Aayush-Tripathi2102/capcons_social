import React from "react";
import { SidebarChecklistSkeleton } from "./SidebarChecklistSkeleton";
import { localStorageService } from "@/lib/localStorage";
import { useGetProfile } from "@/hooks/api";
import { TrendingCoursesLoader } from "./TrendingCoursesLoader";
import dynamic from "next/dynamic";
import { ReferCardLoader } from "./ReferCardLoader";
import { motion } from "motion/react";

const TrendingCourses = dynamic(
  () => import("@/components/common/SideBarCards/TrendingCourses"),
  {
    loading: () => <TrendingCoursesLoader />,
  },
);

const OnboardingChecklist = dynamic(
  () =>
    import("@/components/common/SideBarCards/onBoarding").then(
      (mod) => mod.OnboardingChecklist,
    ),
  {
    loading: () => <SidebarChecklistSkeleton />,
  },
);

const ReferCard = dynamic(
  () => import("@/components/common/SideBarCards/ReferCard"),
  {
    loading: () => <ReferCardLoader />,
  },
);

const STEPS = [
  { id: "photo", href: "/social/profile/photo", label: "Add profile photo" },
  { id: "post", href: "/social", label: "Create your first post" },
  { id: "circles", href: "/social/circles", label: "Follow 5 circles" },
  { id: "email", href: "/verify", label: "Verify your email" },
];

export default function HomeSidebarPage() {
  const { data: profileData, isPending: isProfilePending } = useGetProfile();
  const [hasMounted, setHasMounted] = React.useState(false);
  const [isVerified, setIsVerified] = React.useState(false);

  React.useEffect(() => {
    setHasMounted(true);
    setIsVerified(Boolean(localStorageService.getActiveUserIsVerified()));
  }, []);

  const isProfilePhoto = !!profileData?.profile_picture;
  const isCircleCount = (profileData?.circle_count ?? 0) >= 5;
  const isPostCount = (profileData?.post_count ?? 0) >= 1;
  const isChecklistReady = hasMounted && !isProfilePending;

  const completedStepIds = React.useMemo(() => {
    if (!isChecklistReady) return [];

    const ids: string[] = [];
    if (isProfilePhoto) ids.push("photo");
    if (isPostCount) ids.push("post");
    if (isCircleCount) ids.push("circles");
    if (isVerified) ids.push("email");
    return ids;
  }, [
    isChecklistReady,
    isProfilePhoto,
    isPostCount,
    isCircleCount,
    isVerified,
  ]);
  return (
    <motion.div 
      initial={{ x: "100%", opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: "100%", opacity: 0 }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      className="flex w-full flex-col pb-2 gap-4"
    >
      {isChecklistReady ? (
        <OnboardingChecklist
          steps={STEPS}
          defaultCompletedIds={completedStepIds}
        />
      ) : (
        <SidebarChecklistSkeleton />
      )}
      <TrendingCourses />
      <ReferCard />
    </motion.div>
  );
}
