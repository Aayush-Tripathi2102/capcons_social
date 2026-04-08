import { useMetadata } from "@/hooks/api/metadata";
import { LinkPreviewCard } from "./_editor/LinkPreview/LinkPreviewCard";

const URL_RE =
  /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&//=]*)/gi;

function extractFirstUrl(text?: string | null): string | null {
  if (!text) return null;
  URL_RE.lastIndex = 0;
  const match = URL_RE.exec(text);
  return match ? match[0] : null;
}

/**
 * PostLinkPreview
 *
 * Renders a link preview below post content when a URL is detected.
 * Uses the same `useMetadata` hook and shared cache as the editor.
 *
 * @param content - raw text content of the post
 */
export function PostLinkPreview({ content }: { content?: string | null }) {
  const url = extractFirstUrl(content);
  const { data, isLoading } = useMetadata(url);

  if (!url) return null;

  // Animated skeleton while loading
  if (isLoading) {
    return (
      <div className="mt-2.5 rounded-xl border border-border bg-card overflow-hidden animate-pulse">
        <div className="w-full h-24 bg-muted" />
        <div className="px-3 py-2.5 space-y-2">
          <div className="h-2.5 w-24 bg-muted rounded-full" />
          <div className="h-3.5 w-3/4 bg-muted rounded-full" />
          <div className="h-3 w-full bg-muted rounded-full" />
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="mt-2.5" onClick={(e) => e.stopPropagation()}>
      <LinkPreviewCard data={data} onDismiss={() => {}} />
    </div>
  );
}
