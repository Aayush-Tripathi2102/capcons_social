"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { localStorageService } from "@/lib/localStorage";

export default function ProfileRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    const userId = localStorageService.getActiveUserId();
    if (userId) {
      router.replace(`/social/profile/${userId}`);
    }
  }, [router]);

  return null;
}
