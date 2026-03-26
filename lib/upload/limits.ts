import { lookup as lookupMimeType } from "mime-types";

const BYTES_PER_MB = 1024 * 1024;

export const NEXT_UPLOAD_BODY_SIZE_LIMIT = "50mb";

export const IMAGE_UPLOAD_LIMIT_BYTES = 10 * BYTES_PER_MB;
export const MP4_UPLOAD_LIMIT_BYTES = 50 * BYTES_PER_MB;
export const DEFAULT_UPLOAD_LIMIT_BYTES = 20 * BYTES_PER_MB;

export type UploadLimitContext = {
  mimeType?: string | null;
  fileName?: string | null;
};

export const resolveMimeType = ({
  mimeType,
  fileName,
}: UploadLimitContext) => {
  const normalizedMimeType = mimeType?.toLowerCase().trim();

  if (normalizedMimeType) {
    return normalizedMimeType;
  }

  const inferredMimeType = fileName ? lookupMimeType(fileName) : false;

  return typeof inferredMimeType === "string"
    ? inferredMimeType.toLowerCase()
    : "";
};

export const getUploadLimitForFile = (input: UploadLimitContext) => {
  const resolvedMimeType = resolveMimeType(input);

  if (resolvedMimeType.startsWith("image/")) {
    return IMAGE_UPLOAD_LIMIT_BYTES;
  }

  if (resolvedMimeType === "video/mp4") {
    return MP4_UPLOAD_LIMIT_BYTES;
  }

  return DEFAULT_UPLOAD_LIMIT_BYTES;
};

export const formatUploadLimit = (limitInBytes: number) =>
  `${Math.round(limitInBytes / BYTES_PER_MB)}MB`;
