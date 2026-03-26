// hooks/api/upload/queries.tsx
import { isAxiosError } from "axios";
import { lookup as lookupMimeType } from "mime-types";
import { toast } from "sonner";
import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS, CAPCONS_CIRCLE_ID } from "@/config/constants";
import { formatUploadLimit, getUploadLimitForFile } from "@/lib/upload/limits";
import type {
  TUploadResponse,
  TUploadError,
  ContentType,
  TFileItem,
} from "./types";

const UPLOAD_CONTENT_RULES: Record<
  ContentType,
  {
    types: string[];
  }
> = {
  image: {
    types: ["image/jpeg", "image/png", "image/webp", "image/gif"],
  },
  video: {
    types: ["video/mp4", "video/webm", "video/mov"],
  },
  audio: {
    types: ["audio/mpeg", "audio/mp3", "audio/wav", "audio/ogg"],
  },
  docs: {
    types: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
      "text/csv",
      "application/zip",
    ],
  },
};

const FILE_NAME_EMOJI_PATTERN =
  /[\p{Extended_Pictographic}\p{Regional_Indicator}\u200D\uFE0F]/gu;
const FILE_NAME_INVALID_CHAR_PATTERN = /[<>:"/\\|?*\u0000-\u001F]/g;
const FILE_NAME_TRAILING_DOTS_PATTERN = /\.+$/g;
const FILE_NAME_WHITESPACE_PATTERN = /\s+/g;

const decodeFileName = (fileName: string) => {
  try {
    return decodeURIComponent(fileName);
  } catch {
    return fileName;
  }
};

const splitFileName = (fileName: string) => {
  const lastDotIndex = fileName.lastIndexOf(".");

  if (lastDotIndex <= 0) {
    return {
      baseName: fileName,
      extension: "",
    };
  }

  return {
    baseName: fileName.slice(0, lastDotIndex),
    extension: fileName.slice(lastDotIndex),
  };
};

const normalizeUploadFileName = (fileName: string) => {
  const decodedFileName = decodeFileName(fileName).normalize("NFKC").trim();
  const { baseName, extension } = splitFileName(decodedFileName);

  const normalizedBaseName = baseName
    .replace(FILE_NAME_EMOJI_PATTERN, "")
    .replace(FILE_NAME_INVALID_CHAR_PATTERN, " ")
    .replace(FILE_NAME_TRAILING_DOTS_PATTERN, "")
    .replace(FILE_NAME_WHITESPACE_PATTERN, " ")
    .trim();

  const normalizedExtension = extension
    .replace(FILE_NAME_EMOJI_PATTERN, "")
    .replace(FILE_NAME_INVALID_CHAR_PATTERN, "")
    .replace(FILE_NAME_WHITESPACE_PATTERN, "")
    .toLowerCase();

  return `${normalizedBaseName || "file"}${normalizedExtension}`;
};

const resolveUploadMimeType = (file: File) => {
  const normalizedMimeType = file.type.toLowerCase().trim();

  if (normalizedMimeType) {
    return normalizedMimeType;
  }

  const inferredMimeType = lookupMimeType(file.name);

  return typeof inferredMimeType === "string"
    ? inferredMimeType.toLowerCase()
    : "";
};

const inferMimeTypeFromFileName = (fileName: string) => {
  const inferredMimeType = lookupMimeType(fileName);

  return typeof inferredMimeType === "string"
    ? inferredMimeType
    : "application/octet-stream";
};

const getFileNameFromUrl = (fileUrl: string) => {
  try {
    const url = new URL(fileUrl);
    const pathName = url.pathname.split("/").pop();

    return normalizeUploadFileName(pathName || "file");
  } catch {
    return normalizeUploadFileName(fileUrl.split("/").pop() || "file");
  }
};

const normalizeUploadFile = (file: File) => {
  const normalizedFileName = normalizeUploadFileName(file.name);

  if (normalizedFileName === file.name) {
    return file;
  }

  return new File([file], normalizedFileName, {
    type: file.type || inferMimeTypeFromFileName(normalizedFileName),
    lastModified: file.lastModified,
  });
};

const validateUploadFile = (contentType: ContentType, file: File) => {
  const rule = UPLOAD_CONTENT_RULES[contentType];
  const resolvedMimeType = resolveUploadMimeType(file);
  const maxSizeBytes = getUploadLimitForFile({
    mimeType: resolvedMimeType,
    fileName: file.name,
  });

  if (file.size > maxSizeBytes) {
    throw new Error(
      `File too large. Max ${formatUploadLimit(maxSizeBytes)} for ${resolvedMimeType || "this file type"}`,
    );
  }

  if (!resolvedMimeType || !rule.types.includes(resolvedMimeType)) {
    throw new Error(`Invalid file type: ${resolvedMimeType || "unknown"}`);
  }
};

/**
 * Unified upload function for file or remote URL.
 * Restored with full parity from legacy implementation.
 */
export const uploadFile = async (
  contentType: ContentType,
  fileOrUrl: File | string,
  circleId?: string,
): Promise<TFileItem[]> => {
  const effectiveCircleId = circleId ?? CAPCONS_CIRCLE_ID;

  try {
    if (!["audio", "video", "image", "docs"].includes(contentType)) {
      throw new Error(`Invalid content type: ${contentType}`);
    }

    let file: File | null = null;

    if (typeof fileOrUrl === "string") {
      const res = await fetch(fileOrUrl);
      if (!res.ok) throw new Error("Failed to fetch file from URL");
      const blob = await res.blob();
      const fileName = getFileNameFromUrl(fileOrUrl);
      file = new File([blob], fileName, {
        type: blob.type || inferMimeTypeFromFileName(fileName),
      });
    } else {
      file = normalizeUploadFile(fileOrUrl);
    }

    if (!file) throw new Error("No file found for upload");
    validateUploadFile(contentType, file);

    const formData = new FormData();
    formData.append("files", file);
    formData.append("contentType", contentType);
    formData.append("CIRCLE_ID", effectiveCircleId);
    formData.append("bucket", "capconscom");

    const { data } = await apiRequest.post<TUploadResponse>(
      API_ENDPOINTS.utils.upload,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 60000,
      },
    );

    return data.files;
  } catch (error: unknown) {
    if (isAxiosError<TUploadError>(error) && error.response) {
      throw {
        message: error.response.data?.message || "Upload failed",
        field: error.response.data?.field,
        code: error.response.data?.code,
      } as TUploadError;
    }
    throw new Error(
      error instanceof Error ? error.message : "Unexpected upload error",
    );
  }
};

export const uploadFileMulti = async (
  contentType: ContentType,
  fileOrUrl: File | string,
  uploadPath: string,
  circleId?: string,
): Promise<TFileItem[]> => {
  const effectiveCircleId = circleId ?? CAPCONS_CIRCLE_ID;

  try {
    if (!["audio", "video", "image", "docs"].includes(contentType)) {
      throw new Error(`Invalid content type: ${contentType}`);
    }

    let file: File | null = null;

    if (typeof fileOrUrl === "string") {
      const res = await fetch(fileOrUrl);
      if (!res.ok) throw new Error("Failed to fetch file from URL");
      const blob = await res.blob();
      const fileName = getFileNameFromUrl(fileOrUrl);
      file = new File([blob], fileName, {
        type: blob.type || inferMimeTypeFromFileName(fileName),
      });
    } else {
      file = normalizeUploadFile(fileOrUrl);
    }

    if (!file) throw new Error("No file found for upload");
    validateUploadFile(contentType, file);

    const formData = new FormData();
    formData.append("files", file);
    formData.append("contentType", contentType);
    formData.append("uploadPath", uploadPath);
    formData.append("CIRCLE_ID", effectiveCircleId);
    formData.append("bucket", "capconscom");

    const { data } = await apiRequest.post<TUploadResponse>(
      API_ENDPOINTS.utils.uploadMulti,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 60000,
      },
    );

    return data.files;
  } catch (error: unknown) {
    if (isAxiosError<TUploadError>(error) && error.response) {
      throw {
        message: error.response.data?.message || "Upload failed",
        field: error.response.data?.field,
        code: error.response.data?.code,
      } as TUploadError;
    }
    throw new Error(
      error instanceof Error ? error.message : "Unexpected upload error",
    );
  }
};

/**
 * React Query upload hook
 */
export const useUploadFile = (
  options?: UseMutationOptions<
    TFileItem[],
    TUploadError,
    { contentType: ContentType; fileOrUrl: File | string; circleId?: string }
  >,
) => {
  return useMutation({
    mutationKey: ["upload-file"],
    mutationFn: ({ contentType, fileOrUrl, circleId }) =>
      uploadFile(contentType, fileOrUrl, circleId),
    ...options,
  });
};

export const useUploadFileMulti = (
  uploadPath: string,
  options?: UseMutationOptions<
    TFileItem[],
    TUploadError,
    { contentType: ContentType; fileOrUrl: File | string; circleId?: string }
  >,
) => {
  return useMutation({
    mutationKey: ["upload-file"],
    mutationFn: ({ contentType, fileOrUrl, circleId }) =>
      uploadFileMulti(contentType, fileOrUrl, uploadPath, circleId),
    ...options,
    onSuccess: () => {
      toast.success("File uploaded successfully");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to upload file");
    },
  });
};
