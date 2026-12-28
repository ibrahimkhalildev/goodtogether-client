import { Suspense } from "react";
import type { Metadata } from "next";
import { EventDetailsSkeleton } from "@/components/events/event-details-skeleton";
import { EventDetailsView } from "@/components/events/event-details-view";

export const metadata: Metadata = {
  title: "Event Details — GoodTogether",
  description:
    "View community event details, organizer information, volunteer count, and join local social service drives on GoodTogether.",
};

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
