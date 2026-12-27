import type { Metadata } from "next";
import { CreateEventView } from "@/components/events/create-event-view";

export const metadata: Metadata = {
  title: "Create Event — GoodTogether",
  description:
    "Organize a local social service event—winter clothes drives, cleanups, tree plantations, and community relief initiatives.",
};

export default function CreateEventPage() {
  return (
    <section aria-label="Create a Community Event" className="w-full">
      <CreateEventView />
    </section>
  );
}
