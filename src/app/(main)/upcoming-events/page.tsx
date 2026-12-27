import { Suspense } from "react";
import type { Metadata } from "next";
import { UpcomingEventsSkeleton } from "@/components/events/upcoming-events-skeleton";
import { UpcomingEventsView } from "@/components/events/upcoming-events-view";

export const metadata: Metadata = {
  title: "Upcoming Events — GoodTogether",
  description:
    "Browse upcoming community-driven social service events across Bangladesh. Search by location, date, or cause and volunteer locally.",
};

export default function UpcomingEventsPage() {
  return (
    <section aria-label="Upcoming community events" className="w-full">
      <Suspense fallback={<UpcomingEventsSkeleton />}>
        <UpcomingEventsView />
      </Suspense>
    </section>
  );
}
