import React from 'react'

export default function PostReplyContext({replyTo}: {replyTo: string}) {
  return (
    <p className="mt-0.5 text-xs text-muted-foreground">
      Replying to <span className="hover:text-primary/50">{replyTo}</span>
    </p>
  );
}
