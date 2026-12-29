"use client";

import * as React from "react";
import { Loader2, UserMinus } from "lucide-react";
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
import { leaveRemoteEvent } from "@/lib/services/events-api";
import {
  refreshUserJoinedEvents,
  removeSyncedJoin,
} from "@/lib/services/events-store";
import type { JoinedEventItem } from "@/types/event";

interface LeaveEventDialogProps {
  item: JoinedEventItem | null;
  userEmail: string;
  onOpenChange: (open: boolean) => void;
}

export function LeaveEventDialog({
  item,
  userEmail,
  onOpenChange,
}: LeaveEventDialogProps) {
  const [isLeaving, setIsLeaving] = React.useState(false);

  const handleDialogOpenChange = (nextOpen: boolean) => {
    if (isLeaving) return;
    onOpenChange(nextOpen);
  };

  const handleConfirmLeave = async () => {
    if (!item || isLeaving) return;
    setIsLeaving(true);

    try {
      const result = await leaveRemoteEvent(item.event.id, userEmail);
      if (!result.ok) {
        toast.add({
          title: "Could not leave event",
          description: result.message,
          type: "error",
        });

        if (result.status === 404) {
          removeSyncedJoin(item.event.id, userEmail);
          void refreshUserJoinedEvents(userEmail);
          onOpenChange(false);
        }
        return;
      }

      removeSyncedJoin(
        item.event.id,
        userEmail,
        result.event,
        result.participantsCount,
      );

      toast.add({
        title: "Participation cancelled",
        description: `You have left "${item.event.title}". You can rejoin anytime before the drive.`,
        type: "info",
      });
      onOpenChange(false);
    } finally {
      setIsLeaving(false);
    }
  };

  return (
    <AlertDialog open={Boolean(item)} onOpenChange={handleDialogOpenChange}>
      <AlertDialogContent className="rounded-2xl p-6 sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogMedia className="rounded-xl bg-destructive/12 text-destructive">
            <UserMinus className="size-5" aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle className="font-heading text-lg font-bold text-foreground">
            Cancel your participation?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm leading-relaxed">
            You are about to leave{" "}
            <span className="font-semibold text-foreground">
              &ldquo;{item?.event.title}&rdquo;
            </span>
            . Your volunteer spot will be released, and you can always rejoin
            from the event page before it starts.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter className="-mx-6 -mb-6 mt-2 rounded-b-2xl px-6 py-4">
          <AlertDialogCancel
            disabled={isLeaving}
            className="h-10 cursor-pointer rounded-xl px-4"
          >
            Keep My Spot
          </AlertDialogCancel>
          <AlertDialogAction
            type="button"
            disabled={isLeaving}
            onClick={handleConfirmLeave}
            className="h-10 cursor-pointer gap-2 rounded-xl bg-destructive px-5 text-white hover:bg-destructive/90"
          >
            {isLeaving ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                <span>Leaving...</span>
              </>
            ) : (
              <>
                <UserMinus className="size-4" aria-hidden="true" />
                <span>Leave Event</span>
              </>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
