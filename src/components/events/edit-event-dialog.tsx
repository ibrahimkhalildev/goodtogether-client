"use client";

import { Pencil } from "lucide-react";
import { EventForm } from "@/components/events/event-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { updateLocalEvent } from "@/lib/services/events-store";
import type { ValidatedEventForm } from "@/lib/validators/event";
import type { CommunityEvent } from "@/types/event";

interface EditEventDialogProps {
  event: CommunityEvent | null;
  requesterEmail: string;
  onOpenChange: (open: boolean) => void;
}

export function EditEventDialog({
  event,
  requesterEmail,
  onOpenChange,
}: EditEventDialogProps) {
  const handleUpdate = async (data: ValidatedEventForm) => {
    if (!event) return;

    // Frontend local update until Express + MongoDB + JWT PATCH /events/:id is connected.
    await new Promise((resolve) => setTimeout(resolve, 350));

    const result = updateLocalEvent(event.id, requesterEmail, {
      title: data.title,
      description: data.description,
      eventType: data.eventType,
      thumbnailUrl: data.thumbnailUrl,
      location: data.location,
      eventDate: data.eventDate.toISOString(),
    });

    if (!result.ok) {
      toast.add({
        title: "Update blocked",
        description: result.error,
        type: "error",
      });
      return;
    }

    toast.add({
      title: "Event updated!",
      description: `"${data.title}" has been saved.`,
      type: "success",
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={Boolean(event)} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl p-6 sm:max-w-2xl sm:p-7">
        <DialogHeader className="border-b border-border/75 pb-4 text-left">
          <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11.5px] font-semibold text-primary">
            <Pencil className="size-3" aria-hidden="true" />
            <span>Edit Event Details</span>
          </div>
          <DialogTitle className="mt-2 font-heading text-xl font-extrabold text-brand-deep sm:text-2xl dark:text-emerald-50">
            Update Community Event
          </DialogTitle>
          <DialogDescription>
            Modify the schedule, venue, cover photo, or volunteer details. All
            fields and future-date rules remain validated.
          </DialogDescription>
        </DialogHeader>

        {event && (
          <div className="pt-2">
            <EventForm
              key={event.id}
              mode="edit"
              creatorEmail={requesterEmail}
              initialValues={{
                title: event.title,
                eventType: event.eventType,
                eventDate: new Date(event.eventDate),
                location: event.location,
                thumbnailUrl: event.thumbnailUrl,
                description: event.description,
              }}
              submitLabel="Save Event Changes"
              onSubmit={handleUpdate}
            />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
