"use client";
import { localStorageService } from "@/lib/localStorage";
import { useRouter } from "next/navigation";
import React, { useEffect } from "react";

export default function CirclePage() {
  const router = useRouter();

  useEffect(() => {
    const userslug = localStorageService.getActiveUserUserslug();
    const circleSlug = localStorageService.getActiveCircleSlug();
    if (userslug && circleSlug) {
      router.replace(`/social/profile/${userslug}/circle/${circleSlug}`);
    }
  }, [router]);
  return null;
}
