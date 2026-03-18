import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";
import Image from "next/image";

export default function TrendingCourses() {
  return (
    <Card className="border-none! p-0! shadow-none! before:shadow-none! px-4! gap-4!">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium tracking-[-0.02em] text-foreground">
          Trending Courses
        </span>
        <ArrowRight className="size-4" />
      </div>

      {Array.from({ length: 2 }).map((_, i) => (
        <Card key={i} className="p-2! flex-row! gap-2!">
          <div className="relative shrink-0 size-14 aspect-square rounded-xl overflow-hidden">
            <Image
              src="https://assets.capcons.social/pfpimages/eshan_pfp.jpg"
              alt="course"
              fill
              className="object-cover"
            />
          </div>

          <div>
            <span className="text-sm font-medium tracking-[-0.02em] text-foreground line-clamp-1">
              How to build a successful startup
            </span>
            <span className="text-xs tracking-[-0.02em] text-foreground">
              By Eshan
            </span>
          </div>
        </Card>
      ))}
    </Card>
  );
}
