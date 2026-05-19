"use client";

import React, { useState } from "react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { useUpdateCircleProfile } from "@/hooks/api/circles/queries";

export default function TaglineForm({
  initialValue,
}: {
  initialValue: string;
}) {
  const [tagline, setTagline] = useState(initialValue);

  const { mutate, isPending } = useUpdateCircleProfile();

  const handleSave = () => {
    mutate({
      section: "purpose",
      payload: {
        tag_line: tagline,
      },
    });
  };

  return (
    <>
      <Input
        type="text"
        value={tagline}
        onChange={(e) => setTagline(e.target.value)}
        className="w-full"
        placeholder="Enter tagline"
      />

      <div className="w-full flex items-center justify-center mt-4">
        <Button
          variant="default"
          className="text-[12.6px]"
          onClick={handleSave}
          disabled={isPending}
        >
          {isPending ? "Saving..." : "Save"}
        </Button>
      </div>
    </>
  );
}
