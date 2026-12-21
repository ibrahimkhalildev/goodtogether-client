import type { FileCategory, FileCategoryConfig } from "./types";

const MB = 1024 * 1024;

export const FILE_CATEGORIES: Record<FileCategory, FileCategoryConfig> = {
  image: {
    label: "Image",
    directory: "/images",
    extensions: ["jpg", "jpeg", "png", "webp", "gif", "svg", "avif"],
    mimeTypes: [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "image/svg+xml",
      "image/avif",
    ],
    maxSizeBytes: 10 * MB,
  },
  pdf: {
    label: "PDF",
    directory: "/pdf",
    extensions: ["pdf"],
    mimeTypes: ["application/pdf"],
    maxSizeBytes: 20 * MB,
  },
  audio: {
    label: "Audio",
    directory: "/audio",
    extensions: ["mp3", "wav", "ogg", "aac", "m4a"],
    mimeTypes: ["audio/mpeg", "audio/wav", "audio/ogg", "audio/aac", "audio/mp4"],
    maxSizeBytes: 50 * MB,
  },
  video: {
    label: "Video",
    directory: "/video",
    extensions: ["mp4", "webm", "mov"],
    mimeTypes: ["video/mp4", "video/webm", "video/quicktime"],
    maxSizeBytes: 200 * MB,
  },
};

/** `accept` attribute value for all categories, e.g. for `<input type="file">`. */
export const ACCEPT_ALL_FILES = Object.values(FILE_CATEGORIES)
  .flatMap((config) => config.mimeTypes)
  .join(",");
