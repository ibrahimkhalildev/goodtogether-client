"use client";

import * as React from "react";
import { Loader2, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "@/components/ui/toast";
import { deleteRemoteEvent } from "@/lib/services/events-api";
import {
  refreshBackendEvents,
  removeSyncedEvent,
} from "@/lib/services/events-store";
import type { CommunityEvent } from "@/types/event";

interface DeleteEventDialogProps {
  event: CommunityEvent | null;
  requesterEmail: string;
  onOpenChange: (open: boolean) => void;
  onDeleted?: (event: CommunityEvent) => void;
}

export function DeleteEventDialog({
  event,
  requesterEmail,
  onOpenChange,
  onDeleted,
}: DeleteEventDialogProps) {
  const [isDeleting, setIsDeleting] = React.useState(false);

  const handleDialogOpenChange = (nextOpen: boolean) => {
    if (isDeleting) return;
    onOpenChange(nextOpen);
  };

  const handleConfirmDelete = async () => {
    if (!event || isDeleting) return;
    setIsDeleting(true);

    try {
      const result = await deleteRemoteEvent(event.id, requesterEmail);

      if (!result.ok) {
        const firstError =
          Object.values(result.errors ?? {})[0] || result.message;

        toast.add({
          title:
            result.status === 403
              ? "Delete not authorized"
              : result.status === 404
                ? "Event already removed"
                : "Could not delete event",
          description: firstError,
          type: "error",
        });

        if (result.status === 404) {
          removeSyncedEvent(event.id);
          void refreshBackendEvents();
          onOpenChange(false);
          onDeleted?.(event);
        }
        return;
      }

      removeSyncedEvent(event.id);
      void refreshBackendEvents();

      toast.add({
        title: "Event deleted",
        description: `"${event.title}" has been permanently removed.`,
        type: "success",
      });
      onOpenChange(false);
      onDeleted?.(event);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AlertDialog open={Boolean(event)} onOpenChange={handleDialogOpenChange}>
      <AlertDialogContent className="rounded-2xl p-6 sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogMedia className="rounded-xl bg-destructive/12 text-destructive">
            <Trash2 className="size-5" aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle className="font-heading text-lg font-bold text-foreground">
            Delete this community event?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm leading-relaxed">
            You are about to permanently remove{" "}
            <span className="font-semibold text-foreground">
              &ldquo;{event?.title}&rdquo;
            </span>
            . This action cannot be undone and the event will no longer appear
            in Upcoming Events.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter className="-mx-6 -mb-6 mt-2 rounded-b-2xl px-6 py-4">
          <AlertDialogCancel
            disabled={isDeleting}
            className="h-10 cursor-pointer rounded-xl px-4"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            type="button"
            disabled={isDeleting}
            onClick={handleConfirmDelete}
            className="h-10 cursor-pointer gap-2 rounded-xl bg-destructive px-5 text-white hover:bg-destructive/90"
          >
            {isDeleting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                <span>Deleting...</span>
              </>
            ) : (
              <>
                <Trash2 className="size-4" aria-hidden="true" />
                <span>Delete Event</span>
              </>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
