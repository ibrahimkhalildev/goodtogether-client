import { format } from "date-fns";
import { getFileUrl } from "@/lib/files";
import type { AuthUser } from "@/types/auth";
import type { CommunityEvent, JoinedEventItem } from "@/types/event";

const LOGO_URL = encodeURI(getFileUrl("image", "GetTogather Logo.png", "logo"));
const IMAGE_FETCH_TIMEOUT_MS = 3500;

/**
 * Loads an image URL into an offscreen canvas and encodes it as PNG data URL.
 * Guarantees compatibility with `@react-pdf/renderer` (which accepts PNG/JPEG
 * only, not WebP/AVIF) and safely returns `null` if CORS or network fails.
 */
async function loadImageAsPngDataUrl(url: string): Promise<string | null> {
  if (typeof window === "undefined" || !url.trim()) return null;

  const controller = new AbortController();
  const timer = window.setTimeout(
    () => controller.abort(),
    IMAGE_FETCH_TIMEOUT_MS,
  );

  try {
    const response = await fetch(url, {
      mode: "cors",
      cache: "force-cache",
      signal: controller.signal,
    });
    if (!response.ok) return null;

    const blob = await response.blob();
    if (!blob.type.startsWith("image/")) return null;

    // PNG/JPEG can be passed straight through via FileReader without re-encoding.
    if (blob.type === "image/png" || blob.type === "image/jpeg") {
      return await new Promise<string | null>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () =>
          resolve(typeof reader.result === "string" ? reader.result : null);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(blob);
      });
    }

    // Convert WebP/AVIF/GIF avatars to PNG via canvas for @react-pdf/renderer.
    const objectUrl = URL.createObjectURL(blob);
    try {
      const dataUrl = await new Promise<string | null>((resolve) => {
        const img = new window.Image();
        img.onload = () => {
          try {
            const size = Math.min(256, Math.max(img.naturalWidth, img.naturalHeight, 96));
            const canvas = document.createElement("canvas");
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext("2d");
            if (!ctx) {
              resolve(null);
              return;
            }
            // Center-crop square for crisp circular avatars
            const minSide = Math.min(img.naturalWidth, img.naturalHeight);
            const sx = (img.naturalWidth - minSide) / 2;
            const sy = (img.naturalHeight - minSide) / 2;
            ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
            resolve(canvas.toDataURL("image/png"));
          } catch {
            resolve(null);
          }
        };
        img.onerror = () => resolve(null);
        img.src = objectUrl;
      });
      return dataUrl;
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

function buildReportFilename(userName: string, generatedAt: Date): string {
  const safeName = userName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  const datePart = format(generatedAt, "yyyy-MM-dd");
  return `GoodTogether-Activity-Report-${safeName || "member"}-${datePart}.pdf`;
}

export interface DownloadActivityReportParams {
  user: AuthUser;
  myEvents: readonly CommunityEvent[];
  joinedEvents: readonly JoinedEventItem[];
  completenessPercent: number;
}

/**
 * Lazily loads `@react-pdf/renderer` on demand, generates the branded
 * GoodTogether Activity PDF Report, and triggers a clean browser download.
 */
export async function downloadActivityReportPdf({
  user,
  myEvents,
  joinedEvents,
  completenessPercent,
}: DownloadActivityReportParams): Promise<string> {
  const generatedAt = new Date();
  const filename = buildReportFilename(user.name, generatedAt);

  // Lazy-load PDF renderer & document builder only when user clicks download.
  const [{ pdf }, { buildActivityReportDocument }, logoDataUrl, avatarDataUrl] =
    await Promise.all([
      import("@react-pdf/renderer"),
      import("@/components/profile/activity-report-pdf"),
      loadImageAsPngDataUrl(LOGO_URL),
      user.photoURL ? loadImageAsPngDataUrl(user.photoURL) : Promise.resolve(null),
    ]);

  const docElement = buildActivityReportDocument({
    user,
    myEvents,
    joinedEvents,
    completenessPercent,
    generatedAtIso: generatedAt.toISOString(),
    logoDataUrl,
    avatarDataUrl,
  });

  const blob = await pdf(docElement).toBlob();
  const blobUrl = URL.createObjectURL(blob);

  try {
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  } finally {
    // Allow browser download manager to consume the object URL before revoking.
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
  }

  return filename;
}
