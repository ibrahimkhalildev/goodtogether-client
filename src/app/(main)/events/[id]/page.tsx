import { Suspense } from "react";
import type { Metadata } from "next";
import { EventDetailsSkeleton } from "@/components/events/event-details-skeleton";
import { EventDetailsView } from "@/components/events/event-details-view";
import {
  buildEventSlugMaps,
  formatSlugAsReadableTitle,
  getEventHref,
  parseEventRouteParam,
} from "@/lib/events/slug";
import {
  fetchRemoteEventById,
  fetchRemoteEvents,
} from "@/lib/services/events-api";
import type { CommunityEvent } from "@/types/event";

const DEFAULT_DESCRIPTION =
  "View community event details, organizer information, volunteer count, and join local social service drives on GoodTogether.";

async function resolveEventForMetadata(rawParam: string): Promise<{
  event: CommunityEvent | null;
  canonicalPath: string | null;
}> {
  const parsed = parseEventRouteParam(rawParam);
  if (!parsed.raw) return { event: null, canonicalPath: null };

  try {
    const allEvents = await fetchRemoteEvents();
    const { idToSlug, slugToId } = buildEventSlugMaps(allEvents);

    let matched: CommunityEvent | null = null;
    if (parsed.legacyEventId) {
      matched =
        allEvents.find((item) => item.id === parsed.legacyEventId) ?? null;
    }
    if (!matched) {
      matched = allEvents.find((item) => item.id === parsed.raw) ?? null;
    }
    if (!matched && parsed.normalizedSlug) {
      const matchedId = slugToId.get(parsed.normalizedSlug);
      if (matchedId) {
        matched = allEvents.find((item) => item.id === matchedId) ?? null;
      }
    }

    if (matched) {
      return {
        event: matched,
        canonicalPath: getEventHref(matched, idToSlug),
      };
    }

    if (parsed.legacyEventId) {
      const single = await fetchRemoteEventById(parsed.legacyEventId);
      if (single) {
        return {
          event: single,
          canonicalPath: getEventHref(single, idToSlug),
        };
      }
    }
  } catch {
    // Gracefully fall back if API is temporarily unreachable.
  }

  return { event: null, canonicalPath: null };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const parsed = parseEventRouteParam(id);
  const { event, canonicalPath } = await resolveEventForMetadata(id);

  if (!event) {
    const readableFromSlug = formatSlugAsReadableTitle(parsed.normalizedSlug);
    return {
      title: readableFromSlug
        ? `${readableFromSlug} — GoodTogether`
        : "Event Details — GoodTogether",
      description: DEFAULT_DESCRIPTION,
    };
  }

  const resolvedCanonical = canonicalPath ?? getEventHref(event);
  const summaryPrefix = [event.eventType, event.location]
    .filter(Boolean)
    .join(" · ");
  const rawDescription = event.description
    ? `${summaryPrefix ? `${summaryPrefix} — ` : ""}${event.description}`
    : DEFAULT_DESCRIPTION;
  const description =
    rawDescription.length > 160
      ? `${rawDescription.slice(0, 157).trimEnd()}...`
      : rawDescription;
  const title = `${event.title} — GoodTogether`;
  const hasHttpThumb = /^https?:\/\//i.test(event.thumbnailUrl);

  return {
    title,
    description,
    alternates: {
      canonical: resolvedCanonical,
    },
    openGraph: {
      title,
      description,
      url: resolvedCanonical,
      type: "article",
      siteName: "GoodTogether",
      images: hasHttpThumb
        ? [{ url: event.thumbnailUrl, alt: event.title }]
        : undefined,
    },
    twitter: {
      card: hasHttpThumb ? "summary_large_image" : "summary",
      title,
      description,
      images: hasHttpThumb ? [event.thumbnailUrl] : undefined,
    },
  };
}

async function EventDetailsLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EventDetailsView eventId={decodeURIComponent(id)} />;
}

export default function EventDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <section aria-label="Community event details" className="w-full">
      <Suspense fallback={<EventDetailsSkeleton />}>
        <EventDetailsLoader params={params} />
      </Suspense>
    </section>
  );
}
