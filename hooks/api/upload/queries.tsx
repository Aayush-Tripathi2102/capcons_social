// hooks/api/upload/queries.tsx
import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS, CAPCONS_CIRCLE_ID } from "@/config/constants";
import { localStorageService } from "@/lib/localStorage";
import type {
  TUploadResponse,
  TUploadError,
  ContentType,
  TFileItem,
} from "./types";

/**
 * Unified upload function for file or remote URL.
 * Restored with full parity from legacy implementation.
 */
export const uploadFile = async (
  contentType: ContentType,
  fileOrUrl: File | string,
  circleId?: string,
): Promise<TFileItem[]> => {
  const activeCircleId =
    circleId || localStorageService.getActiveWorkspaceId() || "";

  try {
    if (!["audio", "video", "image", "docs"].includes(contentType)) {
      throw new Error(`Invalid content type: ${contentType}`);
    }

    let file: File | null = null;

    if (typeof fileOrUrl === "string") {
      const res = await fetch(fileOrUrl);
      if (!res.ok) throw new Error("Failed to fetch file from URL");
      const blob = await res.blob();
      const fileName = fileOrUrl.split("/").pop() || "file";
      file = new File([blob], fileName, {
        type: blob.type || "application/octet-stream",
      });
    } else {
      file = fileOrUrl;
    }

    if (!file) throw new Error("No file found for upload");

    const limits = {
      image: {
        size: 10 * 1024 * 1024,
        types: ["image/jpeg", "image/png", "image/webp", "image/gif"],
      },
      video: {
        size: 100 * 1024 * 1024,
        types: ["video/mp4", "video/webm", "video/mov"],
      },
      audio: {
        size: 50 * 1024 * 1024,
        types: ["audio/mpeg", "audio/mp3", "audio/wav", "audio/ogg"],
      },
      docs: {
        size: 25 * 1024 * 1024,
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

    const rule = limits[contentType];
    if (file.size > rule.size) {
      throw new Error(
        `File too large. Max ${Math.round(rule.size / 1024 / 1024)}MB`,
      );
    }
    if (!file.type || !rule.types.includes(file.type)) {
      throw new Error(`Invalid file type: ${file.type || "unknown"}`);
    }

    const formData = new FormData();
    formData.append("files", file);
    formData.append("contentType", contentType);
    formData.append("CIRCLE_ID", CAPCONS_CIRCLE_ID);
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
  } catch (error: any) {
    if (error.response) {
      throw {
        message: error.response.data?.message || "Upload failed",
        field: error.response.data?.field,
        code: error.response.data?.code,
      } as TUploadError;
    }
    throw new Error(error.message || "Unexpected upload error");
  }
};

export const uploadFileMulti = async (
  contentType: ContentType,
  fileOrUrl: File | string,
  uploadPath: string,
  circleId?: string,
): Promise<TFileItem[]> => {
  const activeCircleId =
    circleId || localStorageService.getActiveWorkspaceId() || "";

  try {
    if (!["audio", "video", "image", "docs"].includes(contentType)) {
      throw new Error(`Invalid content type: ${contentType}`);
    }

    let file: File | null = null;

    if (typeof fileOrUrl === "string") {
      const res = await fetch(fileOrUrl);
      if (!res.ok) throw new Error("Failed to fetch file from URL");
      const blob = await res.blob();
      const fileName = fileOrUrl.split("/").pop() || "file";
      file = new File([blob], fileName, {
        type: blob.type || "application/octet-stream",
      });
    } else {
      file = fileOrUrl;
    }

    if (!file) throw new Error("No file found for upload");

    const limits = {
      image: {
        size: 10 * 1024 * 1024,
        types: ["image/jpeg", "image/png", "image/webp", "image/gif"],
      },
      video: {
        size: 100 * 1024 * 1024,
        types: ["video/mp4", "video/webm", "video/mov"],
      },
      audio: {
        size: 50 * 1024 * 1024,
        types: ["audio/mpeg", "audio/mp3", "audio/wav", "audio/ogg"],
      },
      docs: {
        size: 25 * 1024 * 1024,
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

    const rule = limits[contentType];
    if (file.size > rule.size) {
      throw new Error(
        `File too large. Max ${Math.round(rule.size / 1024 / 1024)}MB`,
      );
    }
    if (!file.type || !rule.types.includes(file.type)) {
      throw new Error(`Invalid file type: ${file.type || "unknown"}`);
    }

    const formData = new FormData();
    formData.append("files", file);
    formData.append("contentType", contentType);
    formData.append("uploadPath", uploadPath);
    formData.append("CIRCLE_ID", CAPCONS_CIRCLE_ID);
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
  } catch (error: any) {
    if (error.response) {
      throw {
        message: error.response.data?.message || "Upload failed",
        field: error.response.data?.field,
        code: error.response.data?.code,
      } as TUploadError;
    }
    throw new Error(error.message || "Unexpected upload error");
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
  });
};
