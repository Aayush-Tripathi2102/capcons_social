"use client";
import { cn } from "@/lib/utils";
import { type VariantProps, cva } from "class-variance-authority";
import { type DragEvent, type ReactNode, useState } from "react";
import { toast } from "sonner";
import { CloudUpload } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import { resizeImage } from "./resizse-image";
import { LoadingCircle } from "./loading-circle";

// ===== TYPES =====
type AcceptedFileFormats =
  | "any"
  | "images"
  | "csv"
  | "documents"
  | "programResourceImages"
  | "programResourceFiles";

type FileUploadReadFileProps =
  | {
      readFile?: false;
      onChange?: (data: { file: File }) => void;
    }
  | {
      readFile: true;
      onChange?: (data: { file: File; src: string }) => void;
    };

export type FileUploadProps = FileUploadReadFileProps & {
  id?: string;
  accept: AcceptedFileFormats;
  className?: string;
  iconClassName?: string;
  previewClassName?: string;
  icon?: LucideIcon;
  customPreview?: ReactNode;
  imageSrc?: string | null;
  loading?: boolean;
  clickToUpload?: boolean;
  showHoverOverlay?: boolean;
  content?: ReactNode | null;
  targetResolution?: { width: number; height: number };
  maxFileSizeMB?: number;
  accessibilityLabel?: string;
  disabled?: boolean;
  iconSize?: number;
  cardTitle?: string;
  CardDescription?: string;
  customContent?: ReactNode;
} & VariantProps<typeof imageUploadVariants>;

// ===== CONSTANTS =====
const documentTypes = [
  "application/pdf",
  "text/plain",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/csv",
];

const acceptFileTypes: Record<
  AcceptedFileFormats,
  { types: string[]; errorMessage?: string }
> = {
  any: { types: [] },
  images: {
    types: ["image/png", "image/jpeg"],
    errorMessage: "File type not supported (.png or .jpg only)",
  },
  csv: {
    types: ["text/csv"],
    errorMessage: "File type not supported (.csv only)",
  },
  documents: {
    types: documentTypes,
    errorMessage: "File type not supported (document files only)",
  },
  programResourceImages: {
    types: ["image/svg+xml", "image/png", "image/jpeg", "image/webp"],
    errorMessage: "File type not supported (.svg, .png, .jpg, or .webp only)",
  },
  programResourceFiles: {
    types: [...documentTypes, "application/zip"],
    errorMessage: "File type not supported (document or zip files only)",
  },
};

const imageUploadVariants = cva(
  "group relative isolate flex aspect-[1200/630] w-full flex-col items-center justify-center overflow-hidden bg-white lg:bg-zinc-100 dark:bg-zinc-900 dark:lg:bg-zinc-950 transition-all hover:bg-zinc-50",
  {
    variants: {
      variant: {
        default: "rounded-md border border-zinc-300 shadow-sm",
        plain: "",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

// ===== SUB-COMPONENTS =====

function LoadingOverlay() {
  return (
    <div className="absolute z-[5] flex h-full w-full items-center justify-center rounded-[inherit] bg-white">
      <LoadingCircle />
    </div>
  );
}

function DragOverlay({ active }: { active: boolean }) {
  return (
    <div
      className={cn(
        "absolute z-[3] flex h-full w-full flex-col items-center justify-center rounded-[inherit] bg-white transition-all",
        active ? "cursor-copy border-2 border-black opacity-100" : "opacity-0",
      )}
    />
  );
}

interface UploadContentProps {
  icon: LucideIcon;
  iconClassName?: string;
  content: ReactNode | null;
  clickToUpload: boolean;
  showHoverOverlay: boolean;
  imageSrc: string;
  iconSize?: number;
  customContent: ReactNode;
  cardTitle?: string;
  CardDescription?: string;
}

function UploadContent({
  icon: Icon,
  iconClassName,
  content,
  clickToUpload,
  showHoverOverlay,
  imageSrc,
  iconSize = 20,
  cardTitle,
  CardDescription,
  customContent,
}: UploadContentProps) {
  if (content === null) return null;

  const wrapperClasses = cn(
    "absolute inset-0 w-full h-full z-[1] flex flex-col gap-2 cursor-pointer select-none",
    imageSrc &&
      cn(
        "opacity-0",
        showHoverOverlay &&
          "group-hover:opacity-100 transition-all duration-300",
      ),
  );

  if (customContent) {
    return <div className={wrapperClasses}>{customContent}</div>;
  }

  return (
    <div
      className={cn(
        "absolute z-[1] flex flex-col px-6 py-4 items-start justify-center gap-2 cursor-pointer select-none",
        imageSrc &&
          cn(
            "opacity-0",
            showHoverOverlay &&
              "group-hover:opacity-100 transition-all duration-300",
          ),
      )}
    >
      {/* Header with icon + title */}
      <div className="flex items-center gap-2">
        <Icon size={iconSize} className={cn("text-zinc-800", iconClassName)} />

        {cardTitle && (
          <p className="text-zinc-900 text-sm font-semibold capitalize">
            {cardTitle}
          </p>
        )}
      </div>

      {/* Description */}
      {CardDescription && (
        <p className="text-xs text-zinc-500">{CardDescription}</p>
      )}

      {/* Bottom gray hint text */}
      {!CardDescription && !content && (
        <div className="text-center">
          <p className="text-sm text-zinc-700 font-medium">
            Drag and drop {clickToUpload && "or click"} to upload
          </p>
          <p className="text-xs text-zinc-500">
            We recommend using high quality files under 10MB
          </p>
        </div>
      )}

      {/* If user provided `content`, render it */}
      {content && <div>{content}</div>}
    </div>
  );
}

interface ImagePreviewProps {
  src: string;
  alt: string;
  className?: string;
  customPreview?: ReactNode;
}

function ImagePreview({
  src,
  alt,
  className,
  customPreview,
}: ImagePreviewProps) {
  if (customPreview) return <>{customPreview}</>;

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="(max-width: 768px) 100vw, 50vw"
      unoptimized
      className={cn("rounded-[inherit] object-contain", className)}
    />
  );
}

interface HiddenFileInputProps {
  id?: string;
  accept: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
}

function HiddenFileInput({
  id,
  accept,
  onChange,
  disabled,
}: HiddenFileInputProps) {
  return (
    <div className="sr-only">
      <input
        id={id}
        type="file"
        accept={accept}
        onChange={onChange}
        disabled={disabled}
      />
    </div>
  );
}

// ===== HOOKS =====

interface UseFileValidationProps {
  accept: AcceptedFileFormats;
  maxFileSizeMB: number;
  targetResolution?: { width: number; height: number };
}

function useFileValidation({
  accept,
  maxFileSizeMB,
  targetResolution,
}: UseFileValidationProps) {
  const validateAndProcessFile = async (file: File): Promise<File | null> => {
    if (maxFileSizeMB > 0 && file.size / 1024 / 1024 > maxFileSizeMB) {
      toast.error(`File size too big (max ${maxFileSizeMB} MB)`);
      return null;
    }

    const acceptedTypes = acceptFileTypes[accept].types;
    if (acceptedTypes.length && !acceptedTypes.includes(file.type)) {
      toast.error(
        acceptFileTypes[accept].errorMessage ?? "File type not supported",
      );
      return null;
    }

    let fileToUse = file;

    if (targetResolution && file.type.startsWith("image/")) {
      try {
        const resizedFile = await resizeImage(file, targetResolution);
        const blob = await fetch(resizedFile).then((r) => r.blob());
        fileToUse = new File([blob], file.name, { type: file.type });
      } catch (error) {
        console.error("Error resizing image:", error);
      }
    }

    return fileToUse;
  };

  return { validateAndProcessFile };
}

interface UseDragAndDropProps {
  disabled?: boolean;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement> | DragEvent) => void;
}

function useDragAndDrop({ disabled, onFileChange }: UseDragAndDropProps) {
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      setDragActive(true);
    }
  };

  const handleDragLeave = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDrop = async (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      onFileChange(e);
    }
    setDragActive(false);
  };

  return {
    dragActive,
    handleDrag,
    handleDragLeave,
    handleDrop,
  };
}

// ===== MAIN COMPONENT =====

export function FileUpload({
  id,
  readFile,
  onChange,
  variant,
  className,
  iconClassName,
  iconSize,
  previewClassName,
  icon = CloudUpload,
  customPreview,
  accept = "any",
  imageSrc,
  loading = false,
  clickToUpload = true,
  showHoverOverlay = true,
  content,
  maxFileSizeMB = 5,
  targetResolution,
  accessibilityLabel = "File upload",
  disabled = false,
  customContent,
  cardTitle,
  CardDescription,
}: FileUploadProps) {
  const [fileName, setFileName] = useState<string | null>(null);

  const { validateAndProcessFile } = useFileValidation({
    accept,
    maxFileSizeMB,
    targetResolution,
  });

  const onFileChange = async (
    e: React.ChangeEvent<HTMLInputElement> | DragEvent,
  ) => {
    const file =
      "dataTransfer" in e
        ? e.dataTransfer.files && e.dataTransfer.files[0]
        : e.target.files && e.target.files[0];

    if (!file) return;

    setFileName(file.name);

    const fileToUse = await validateAndProcessFile(file);
    if (!fileToUse) return;

    if (readFile) {
      const reader = new FileReader();
      reader.onload = (e) =>
        onChange?.({ src: e.target?.result as string, file: fileToUse });
      reader.readAsDataURL(fileToUse);
      return;
    }

    onChange?.({ file: fileToUse });
  };

  const { dragActive, handleDrag, handleDragLeave, handleDrop } =
    useDragAndDrop({
      disabled,
      onFileChange,
    });

  const acceptedTypes = acceptFileTypes[accept].types;

  return (
    <label
      htmlFor={clickToUpload ? id : undefined}
      className={cn(
        imageUploadVariants({ variant }),
        "relative flex flex-col items-center cursor-pointer justify-center overflow-hidden rounded-2xl",
        showHoverOverlay && "hover:ring-1 hover:ring-zinc-400",
        disabled && "cursor-not-allowed opacity-80",
        className,
      )}
    >
      {loading && <LoadingOverlay />}

      <div
        className="absolute z-[5] inset-0"
        onDragOver={handleDrag}
        onDragEnter={handleDrag}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      />

      <DragOverlay active={dragActive} />

      <UploadContent
        icon={icon}
        iconClassName={iconClassName}
        content={content}
        clickToUpload={clickToUpload}
        showHoverOverlay={showHoverOverlay}
        imageSrc={imageSrc ?? ""}
        iconSize={iconSize}
        customContent={customContent}
        cardTitle={cardTitle}
        CardDescription={CardDescription}
      />

      <span className="sr-only">{accessibilityLabel}</span>

      {imageSrc && (
        <div className="absolute inset-0 z-0">
          <ImagePreview
            src={imageSrc}
            alt={fileName || "Uploaded file preview"}
            className={previewClassName}
            customPreview={customPreview}
          />
        </div>
      )}

      {clickToUpload && (
        <HiddenFileInput
          id={id}
          accept={acceptedTypes.join(",")}
          onChange={onFileChange}
          disabled={disabled}
        />
      )}
    </label>
  );
}
