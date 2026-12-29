const OBJECT_ID_EXACT_REGEX = /^[a-f0-9]{24}$/i;
const OBJECT_ID_SUFFIX_REGEX = /^(.+)-([a-f0-9]{24})$/i;
const UUID_EXACT_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const UUID_SUFFIX_REGEX =
  /^(.+)-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;

export interface EventUrlTarget {
  id: string;
  title: string;
  createdAt?: string;
}

export interface EventSlugMaps {
  idToSlug: Map<string, string>;
  slugToId: Map<string, string>;
}

/**
 * Converts an event title into a clean, lowercase, hyphen-separated SEO slug.
 * Example: "Winter Clothes Distribution – Mirpur 10, Dhaka"
 *       -> "winter-clothes-distribution-mirpur-10-dhaka"
 */
export function slugifyEventTitle(title: string, maxLength = 64): string {
  const normalized = title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (normalized.length <= maxLength) {
    return normalized;
  }

  const sliced = normalized.slice(0, maxLength);
  const lastHyphen = sliced.lastIndexOf("-");
  const trimmed = lastHyphen > 20 ? sliced.slice(0, lastHyphen) : sliced;
  return trimmed.replace(/-+$/g, "");
}

function getCreatedAtMs(createdAt?: string): number {
  if (!createdAt) return Number.MAX_SAFE_INTEGER;
  const ms = Date.parse(createdAt);
  return Number.isFinite(ms) ? ms : Number.MAX_SAFE_INTEGER;
}

/**
 * Deterministically assigns clean, unique title-only slugs across all events.
 * - First event with a title gets: `<title-slug>`
 * - Duplicate titles automatically get: `<title-slug>-2`, `<title-slug>-3`, ...
 * - Ordered by creation time ascending (tie-breaking by ID) so newly created
 *   duplicates never hijack an earlier event's URL.
 */
export function buildEventSlugMaps(
  events: readonly EventUrlTarget[],
): EventSlugMaps {
  const idToSlug = new Map<string, string>();
  const slugToId = new Map<string, string>();
  const usedSlugs = new Set<string>();

  const ordered = [...events].sort((a, b) => {
    const timeDiff = getCreatedAtMs(a.createdAt) - getCreatedAtMs(b.createdAt);
    if (timeDiff !== 0) return timeDiff;
    return a.id.localeCompare(b.id);
  });

  for (const event of ordered) {
    const id = event.id.trim();
    if (!id) continue;

    const base = slugifyEventTitle(event.title) || id;
    let candidate = base;
    let suffix = 2;

    while (usedSlugs.has(candidate)) {
      candidate = `${base}-${suffix}`;
      suffix += 1;
    }

    usedSlugs.add(candidate);
    idToSlug.set(id, candidate);
    slugToId.set(candidate, id);
  }

  return { idToSlug, slugToId };
}

/**
 * Returns the clean SEO-friendly route path for an event:
 * - Unique title:    "/events/voluptate-dolor-dolo"
 * - Duplicate title: "/events/voluptate-dolor-dolo-2"
 */
export function getEventHref(
  event: EventUrlTarget,
  idToSlug?: ReadonlyMap<string, string>,
): string {
  const id = event.id.trim();
  const slug = idToSlug?.get(id) || slugifyEventTitle(event.title) || id;
  return `/events/${encodeURIComponent(slug)}`;
}

export interface ParsedEventParam {
  raw: string;
  /** Lowercased slug to look up in slugToId map (e.g. "voluptate-dolor-dolo" or "voluptate-dolor-dolo-2"). */
  normalizedSlug: string;
  /** Extracted MongoDB ObjectId / UUID when visited via a legacy raw-ID or `<slug>-<id>` URL. */
  legacyEventId: string | null;
}

/**
 * Parses any `/events/[id]` route segment:
 * - Clean title slug:     "voluptate-dolor-dolo" or "voluptate-dolor-dolo-2"
 * - Legacy raw ObjectId:  "6b3358ee396cb7bbb7f2d72a"
 * - Legacy `<slug>-<id>`: "voluptate-dolor-dolo-6b3358ee396cb7bbb7f2d72a"
 */
export function parseEventRouteParam(rawParam: string): ParsedEventParam {
  let decoded = rawParam;
  try {
    decoded = decodeURIComponent(rawParam);
  } catch {
    decoded = rawParam;
  }

  const raw = decoded.trim();
  if (!raw) {
    return { raw: "", normalizedSlug: "", legacyEventId: null };
  }

  if (OBJECT_ID_EXACT_REGEX.test(raw) || UUID_EXACT_REGEX.test(raw)) {
    return { raw, normalizedSlug: "", legacyEventId: raw };
  }

  const objectIdMatch = raw.match(OBJECT_ID_SUFFIX_REGEX);
  if (objectIdMatch) {
    return {
      raw,
      normalizedSlug: slugifyEventTitle(objectIdMatch[1]),
      legacyEventId: objectIdMatch[2],
    };
  }

  const uuidMatch = raw.match(UUID_SUFFIX_REGEX);
  if (uuidMatch) {
    return {
      raw,
      normalizedSlug: slugifyEventTitle(uuidMatch[1]),
      legacyEventId: uuidMatch[2],
    };
  }

  return {
    raw,
    normalizedSlug: slugifyEventTitle(raw) || raw.toLowerCase(),
    legacyEventId: null,
  };
}

/**
 * Turns a URL slug segment into a readable fallback title (used only if metadata
 * cannot reach the API).
 */
export function formatSlugAsReadableTitle(slugPart: string): string {
  const cleaned = slugPart
    .replace(/-\d+$/, "")
    .replace(/-+/g, " ")
    .trim();
  if (!cleaned) return "";
  return cleaned.replace(/\b\w/g, (ch) => ch.toUpperCase());
}
