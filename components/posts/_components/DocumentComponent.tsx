import {
  FileText,
  BarChart2,
  Download,
  ExternalLink,
  File,
} from "lucide-react";

import Link from "next/link";
import { MediaDoc } from "./type";

export function DocComponent({ doc }: { doc: MediaDoc }) {
  const iconMap: Record<string, typeof FileText> = {
    PDF: FileText,
    DOCX: FileText,
    DOC: FileText,
    XLSX: BarChart2,
    XLS: BarChart2,
    CSV: BarChart2,
  };
  const Icon = iconMap[doc.type?.toUpperCase() ?? ""] ?? File;

  return (
    <div className="mt-3 rounded-2xl border border-border bg-muted/30 flex overflow-hidden">
      {doc.preview ? (
        <img
          src={doc.preview}
          alt="Doc preview"
          className="w-16 object-cover shrink-0"
        />
      ) : (
        <div className="w-16 flex items-center justify-center bg-muted shrink-0">
          <Icon className="h-7 w-7 text-muted-foreground" />
        </div>
      )}
      <div className="flex-1 p-3 min-w-0">
        <p className="text-sm font-medium truncate">{doc.name}</p>
        <div className="flex items-center gap-2 mt-0.5">
          {doc.type && (
            <span className="text-xs text-muted-foreground uppercase font-mono">
              {doc.type}
            </span>
          )}
          {doc.size && (
            <span className="text-xs text-muted-foreground">· {doc.size}</span>
          )}
          {doc.pages && (
            <span className="text-xs text-muted-foreground">
              · {doc.pages} pages
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-col items-center justify-center gap-2 px-3">
        <Link
          href={doc.url}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-blue-500 transition-colors text-muted-foreground"
          aria-label="Download"
        >
          <Download className="h-4 w-4" />
        </Link>
        <Link
          href={doc.url}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-blue-500 transition-colors text-muted-foreground"
          aria-label="Open"
        >
          <ExternalLink className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
