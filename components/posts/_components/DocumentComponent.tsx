"use client";

import {
  FileText,
  BarChart2,
  Download,
  ExternalLink,
  File,
} from "lucide-react";

import Link from "next/link";
import { MediaDoc } from "./type";
import { useCallback } from "react";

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

  const handleDownload = useCallback(async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      const proxyUrl = `/api/download?url=${encodeURIComponent(doc.url)}&name=${encodeURIComponent(doc.name)}`;

      const a = document.createElement("a");
      a.href = proxyUrl;
      a.download = doc.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (error) {
      console.error("Download failed:", error);
      window.open(doc.url, "_blank");
    }
  }, [doc.url, doc.name]);

  return (
    <div className="mt-3 rounded-2xl border border-border bg-muted/30 flex flex-col md:grid md:grid-cols-[4rem_1fr_3rem] overflow-hidden w-full max-w-full group">
      {/* Preview Section */}
      <div className="w-full aspect-video md:w-16 md:h-18 md:aspect-square bg-muted shrink-0 relative overflow-hidden border-b md:border-b-0 md:border-r border-border">
        {doc.preview ? (
          <img
            src={doc.preview}
            alt="Doc preview"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-muted/50">
            <Icon className="w-6 h-6 md:w-8 md:h-8 text-muted-foreground/50" />
          </div>
        )}
      </div>

      {/* Content wrapper - uses md:contents to let children participate in the parent grid on desktop */}
      <div className="p-4 md:p-0 flex items-center justify-between md:contents min-w-0">
        {/* Info Area */}
        <div className="p-0 md:p-3 flex-1 min-w-0 flex flex-col justify-center overflow-hidden">
          <p
            className="text-[0.875rem] font-semibold truncate block w-full text-foreground"
            title={doc.name}
          >
            {doc.name}
          </p>
          <div className="flex flex-wrap items-center gap-2 mt-1 overflow-hidden">
            {doc.type && (
              <span className="text-[0.625rem] px-2 py-0.5 rounded-lg bg-secondary text-secondary-foreground uppercase font-bold tracking-wider">
                {doc.type}
              </span>
            )}
            {doc.size && (
              <span className="text-[0.625rem] text-muted-foreground font-medium">
                {doc.size}
              </span>
            )}
            {doc.pages && (
              <span className="text-[0.625rem] text-muted-foreground font-medium">
                · {doc.pages} pages
              </span>
            )}
          </div>
        </div>

        {/* Action Area */}
        <div className="flex flex-row md:flex-col items-center justify-center gap-2 shrink-0 md:p-0 md:border-l border-border md:bg-muted/20 md:h-full">
          <Link
            href={doc.url}
            onClick={handleDownload}
            className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-primary/10 hover:text-primary transition-all text-muted-foreground"
            aria-label="Download"
          >
            <Download className="w-4 h-4" />
          </Link>
          <Link
            href={doc.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-primary/10 hover:text-primary transition-all text-muted-foreground"
            aria-label="Open"
          >
            <ExternalLink className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
