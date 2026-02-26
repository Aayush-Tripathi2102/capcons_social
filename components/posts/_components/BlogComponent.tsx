import React from "react";
import { BlogPost } from "../CapconsPost";
import Link from "next/link";
import { Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function BlogComponent({ blog }: { blog: BlogPost }) {
  return (
    <Link
      href={blog.url ?? "#"}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-3 rounded-2xl border! border-border! overflow-hidden block hover:border-blue-400 transition-colors"
    >
      {blog.cover && (
        <img
          src={blog.cover}
          alt="Blog cover"
          className="w-full h-40 object-cover"
        />
      )}
      <div className="p-3">
        {blog.tags && blog.tags.length > 0 && (
          <div className="flex gap-1.5 flex-wrap mb-2">
            {blog.tags.map((tag) => (
              <Badge
                key={tag}
                className="text-xs px-2 py-0.5 bg-blue-500/10 text-blue-500 rounded-full font-medium"
              >
                {tag}
              </Badge>
            ))}
          </div>
        )}
        <p className="text-sm font-semibold leading-snug line-clamp-2">
          {blog.title}
        </p>
        {blog.subtitle && (
          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
            {blog.subtitle}
          </p>
        )}
        {blog.excerpt && (
          <p className="text-xs text-muted-foreground mt-1.5 line-clamp-3">
            {blog.excerpt}
          </p>
        )}
        <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
          {blog.publishedAt && <span>{blog.publishedAt}</span>}
          {blog.readTime && (
            <>
              {blog.publishedAt && <span>·</span>}
              <span className="flex items-center gap-1">
                <Eye className="h-3 w-3" /> {blog.readTime} read
              </span>
            </>
          )}
        </div>
      </div>
    </Link>
  );
}
