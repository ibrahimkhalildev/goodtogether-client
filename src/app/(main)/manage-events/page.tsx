import type { Metadata } from "next";
import { ManageEventsView } from "@/components/events/manage-events-view";

export const metadata: Metadata = {
  title: "Manage Events — GoodTogether",
  description:
    "View, update, and delete the community social development events you have published on GoodTogether.",
};

export default function ManageEventsPage() {
  return (
    <section aria-label="Manage my community events" className="w-full">
      <ManageEventsView />
    </section>
  );
}
