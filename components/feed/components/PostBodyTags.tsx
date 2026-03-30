import React from "react";

export default function PostBodyTags({labels}: {labels: string[]}) {
  return (
    <div className="mt-1 flex flex-wrap gap-2">
      {labels.map((label, idx) => (
        <span
          key={`${label}-${idx}`}
          className=" text-xs text-primary cursor-pointer"
        >
          {label}
        </span>
      ))}
    </div>
  );
}
