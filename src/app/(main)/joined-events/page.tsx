import type { Metadata } from "next";
import { JoinedEventsView } from "@/components/events/joined-events-view";

export const metadata: Metadata = {
  title: "Joined Events — GoodTogether",
  description:
    "View and track all community social development events you have joined on GoodTogether, organized by event date.",
};

export default function JoinedEventsPage() {
  return (
    <section aria-label="My joined community events" className="w-full">
      <JoinedEventsView />
    </section>
  );
}
