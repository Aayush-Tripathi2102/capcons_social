// hooks/api/upload/types.ts
export type ContentType = "audio" | "video" | "image" | "docs";

export interface TFileItem {
  key: string;
  url: string;
  name: string;
  size: number;
  type: string;
}

export interface TUploadResponse {
  files: TFileItem[];
}

export interface TUploadError {
  message: string;
  field?: string;
  code?: string;
}
