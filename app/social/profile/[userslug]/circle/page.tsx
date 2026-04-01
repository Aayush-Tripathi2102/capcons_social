"use client";
import { localStorageService } from "@/lib/localStorage";
import { useRouter } from "next/navigation";
import React, { useEffect } from "react";

export default function CirclePage() {
  const router = useRouter();

  useEffect(() => {
    const userId = localStorageService.getActiveUserId();
    const circleId = localStorageService.getActiveWorkspaceId();
    if (userId && circleId) {
      router.replace(`/social/profile/${userId}/circle/${circleId}`);
    }
  }, [router]);
  return null;
}
