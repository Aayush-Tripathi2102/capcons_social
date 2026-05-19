"use client";

export const dynamic = "force-dynamic";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { localStorageService } from "@/lib/localStorage";
import Loading from "../loading";

export default function ProfileRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    const userslug = localStorageService.getActiveUserUserslug();
    if (userslug) {
      router.replace(`/social/profile/${userslug}`);
    }
  }, [router]);

  return <Loading />;
}
