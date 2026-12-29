"use client";

import { Pencil } from "lucide-react";
import {
  EventForm,
  type EventFieldErrors,
} from "@/components/events/event-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { updateRemoteEvent } from "@/lib/services/events-api";
import {
  refreshBackendEvents,
  upsertSyncedEvent,
} from "@/lib/services/events-store";
import type { ValidatedEventForm } from "@/lib/validators/event";
import type { CommunityEvent } from "@/types/event";

const MAPPED_ERROR_KEYS = [
  "title",
  "eventType",
  "eventDate",
  "location",
  "thumbnailUrl",
  "description",
] as const;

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
  const handleUpdate = async (
    data: ValidatedEventForm,
  ): Promise<EventFieldErrors | void> => {
    if (!event) return;

    const result = await updateRemoteEvent(
      event.id,
      requesterEmail,
      {
        title: data.title,
        description: data.description,
        eventType: data.eventType,
        thumbnailUrl: data.thumbnailUrl,
        location: data.location,
        eventDate: data.eventDate.toISOString(),
      },
      {
        creatorName: event.creatorName,
        creatorPhotoURL: event.creatorPhotoURL,
      },
    );

    if (!result.ok) {
      const fieldErrors: EventFieldErrors = {};
      if (result.errors) {
        for (const key of MAPPED_ERROR_KEYS) {
          if (result.errors[key]) {
            fieldErrors[key] = result.errors[key];
          }
        }
      }

      const firstError =
        Object.values(result.errors ?? {})[0] || result.message;

      toast.add({
        title:
          result.status === 403
            ? "Update not authorized"
            : result.status === 404
              ? "Event no longer exists"
              : "Could not update event",
        description: firstError,
        type: "error",
      });

      if (result.status === 404) {
        void refreshBackendEvents();
        onOpenChange(false);
        return;
      }

      return fieldErrors;
    }

    upsertSyncedEvent(result.event);
    void refreshBackendEvents();

    toast.add({
      title: "Event updated!",
      description: `"${result.event.title}" has been saved.`,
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
