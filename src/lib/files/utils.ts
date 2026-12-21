import { FILE_CATEGORIES } from "./constants";
import type { FileCategory } from "./types";

export function getFileExtension(name: string): string {
  return name.split(".").pop()?.toLowerCase() ?? "";
}

/** Detect the category from a `File`'s MIME type, falling back to its extension. */
export function getFileCategory(file: File): FileCategory | null {
  const entries = Object.entries(FILE_CATEGORIES) as [
    FileCategory,
    (typeof FILE_CATEGORIES)[FileCategory],
  ][];

  return (
    entries.find(([, config]) => config.mimeTypes.includes(file.type))?.[0] ??
    entries.find(([, config]) =>
      config.extensions.includes(getFileExtension(file.name)),
    )?.[0] ??
    null
  );
}

/** Public URL for a file stored in a category folder, e.g. getFileUrl("image", "photo.jpg"). */
export function getFileUrl(
  category: FileCategory,
  fileName: string,
  subFolder?: string,
): string {
  const folder = subFolder
    ? `${FILE_CATEGORIES[category].directory}/${subFolder}`
    : FILE_CATEGORIES[category].directory;
  return `${folder}/${fileName}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;

  const units = ["KB", "MB", "GB"];
  let size = bytes / 1024;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  return `${size.toFixed(1)} ${units[unitIndex]}`;
}

export interface FileValidationResult {
  valid: boolean;
  category: FileCategory | null;
  error?: string;
}

/** Check a file's type and size against its category limits. */
export function validateFile(
  file: File,
  expectedCategory?: FileCategory,
): FileValidationResult {
  const category = getFileCategory(file);

  if (!category) {
    return { valid: false, category: null, error: "Unsupported file type." };
  }

  if (expectedCategory && category !== expectedCategory) {
    return {
      valid: false,
      category,
      error: `Expected a ${FILE_CATEGORIES[expectedCategory].label} file.`,
    };
  }

  const { maxSizeBytes, label } = FILE_CATEGORIES[category];
  if (file.size > maxSizeBytes) {
    return {
      valid: false,
      category,
      error: `${label} must be ${formatFileSize(maxSizeBytes)} or smaller.`,
    };
  }

  return { valid: true, category };
}
