import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function MarketingPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-svh bg-linear-to-b from-background to-muted p-8 text-center">
      <h1 className="text-5xl font-extrabold tracking-tight mb-4">
        Welcome to Capcons
      </h1>
      <p className="text-xl text-muted-foreground max-w-2xl mb-8">
        The ultimate social platform for creators and communities. Connect,
        engage, and grow without limits.
      </p>
      <div className="flex gap-4">
        <Link href="/register">
          <Button size="lg">Get Started</Button>
        </Link>
        <Link href="/login">
          <Button variant="outline" size="lg">
            Log In
          </Button>
        </Link>
      </div>
    </div>
  );
}
