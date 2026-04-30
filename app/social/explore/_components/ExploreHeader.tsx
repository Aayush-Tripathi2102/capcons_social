"use client";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
} from "@/components/ui/input-group";
import { ArrowLeft, SearchIcon } from "lucide-react";
import { useState } from "react";
import { useDebounce } from "@/app/social/_components/hooks/useDebounceHook";
import { FiltersButtons } from "./FiltersButtons";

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

export default function ExploreHeader() {
  const [filter, setFilter] = useState("latest");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useDebounce(search, 500);

  return (
    <div className="sticky top-0 z-10 h-fit border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 ">
      <div className="h-fit">
        <div className="flex items-center justify-start border-t gap-4 px-4 py-3">
          <ArrowLeft className="size-5 cursor-pointer" />
          <h1 className="text-base font-medium">Explore</h1>
        </div>

        <div className="px-4">
          <InputGroup>
            <InputGroupInput
              aria-label="Search"
              placeholder="Search"
              type="search"
              onChange={(e) => setSearch(e.target.value)}
            />
            <InputGroupAddon>
              <SearchIcon aria-hidden="true" />
            </InputGroupAddon>
          </InputGroup>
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
    </div>
  );
}
