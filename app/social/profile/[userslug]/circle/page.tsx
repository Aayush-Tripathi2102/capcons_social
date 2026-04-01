"use client";
import { localStorageService } from "@/lib/localStorage";
import { useRouter } from "next/navigation";
import React, { useEffect } from "react";

export default function CirclePage() {
  const router = useRouter();

  useEffect(() => {
    const userslug = localStorageService.getActiveUserUserslug();
    const circleId = localStorageService.getActiveWorkspaceId();
    if (userslug && circleId) {
      router.replace(`/social/profile/${userslug}/circle/${circleId}`);
    }
  }, [router]);
  return null;
}
