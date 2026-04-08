import { cn } from '@/lib/utils';
import { Award } from 'lucide-react';
import React from 'react'
import { useDiscussion } from './discussion-context';
import Image from 'next/image';
import { Comment } from './types';

export function DiscussionAwards({
  comment,
  className,
}: {
  comment: Comment;
  className?: string;
}) {
  const { features } = useDiscussion();

  if (!features.showAwards || !comment.awards?.length) {
    return null;
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-1", className)}>
      {comment.awards.map((award) => (
        <span
          className="inline-flex items-center gap-0.5 text-[11px] text-muted-foreground"
          key={award.id}
          title={award.name}
        >
          {award.icon ? (
            <Image
              alt={award.name}
              className="h-3.5 w-3.5"
              height={14}
              src={award.icon}
              unoptimized
              width={14}
            />
          ) : (
            <Award className="h-3 w-3 text-yellow-500" />
          )}

          {(award.count ?? 1) > 1 && (
            <span className="font-medium">{award.count}</span>
          )}
        </span>
      ))}
    </div>
  );
}