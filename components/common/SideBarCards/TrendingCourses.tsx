import React from "react";
import { Card } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";
import Image from "next/image";

export default function TrendingCourses() {
  return (
    <Card className="border-none! p-0! bg-transparent shadow-none! before:shadow-none! gap-2!">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold tracking-[-0.02em] text-foreground">
          Trending Courses
        </span>
        <ArrowRight className="size-4" />
      </div>

      <div className="space-y-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <Card key={i} className="p-2! flex-row! items-center gap-3! rounded-xl!">
            <div className="relative shrink-0 size-12 aspect-square rounded-lg overflow-hidden">
              <Image
                src="https://assets.capcons.social/pfpimages/eshan_pfp.jpg"
              alt="course"
              fill
              className="object-cover"
            />
          </div>

          <div>
            <p className="text-sm font-medium tracking-[-0.02em] text-foreground line-clamp-1">
              How to build a successful startup
            </p>
            <p className="text-xs tracking-[-0.02em] text-muted-foreground whitespace-pre-wrap">
              Sync meetings to Jira & GitHub via AI Sync meetings to Jira &
              GitHub via AI
            </p>
          </div>
        </Card>
      ))}
      </div>
    </Card>
  );
}
