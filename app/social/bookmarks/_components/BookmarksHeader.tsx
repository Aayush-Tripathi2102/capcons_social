import { ArrowLeft } from "lucide-react";
import React, { useState } from "react";
import { FiltersButtons } from "../../explore/_components/FiltersButtons";

export default function BookmarksHeader() {
  const [filter, setFilter] = useState("latest");

  const filtersObject = [
    {
      value: "latest",
      label: "Latest",
    },
    {
      value: "post",
      label: "Post",
    },
    {
      value: "people",
      label: "People",
    },
    {
      value: "circles",
      label: "Circles",
    },
    {
      value: "events",
      label: "Events",
    },
    {
      value: "jobs",
      label: "Jobs",
    },
    {
      value: "course",
      label: "Course",
    },
  ];
  return (
    <div className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 ">
      <div className="flex items-center justify-start border-t gap-4 h-12 px-4 py-3">
        <ArrowLeft className="size-5 cursor-pointer" />
        <h1 className="text-base font-medium">Bookmarks</h1>
      </div>
      <div className="overflow-auto px-4 py-3 flex gap-4 justify-evenly">
        {filtersObject.map((filterItem, idx) => (
          <FiltersButtons
            key={idx}
            label={filterItem.label}
            value={filterItem.value}
            onSelect={setFilter}
            selectedFilter={filter}
          />
        ))}
      </div>
    </div>
  );
}
