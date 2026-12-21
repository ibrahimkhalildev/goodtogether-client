export type FileCategory = "image" | "pdf" | "audio" | "video";

export interface FileCategoryConfig {
  label: string;
  /** Folder under `public/`, also the public URL prefix (e.g. "/images"). */
  directory: string;
  extensions: readonly string[];
  mimeTypes: readonly string[];
  maxSizeBytes: number;
}

export interface ManagedFile {
  name: string;
  category: FileCategory;
  /** Public path, e.g. "/images/gallery/photo.jpg". */
  url: string;
  sizeBytes?: number;
}
