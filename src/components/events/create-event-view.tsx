"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, HeartHandshake } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { CreateEventSkeleton } from "@/components/events/create-event-skeleton";
import { EventForm, type EventFieldErrors } from "@/components/events/event-form";
import { LiveEventPreview } from "@/components/events/live-event-preview";
import { useAuth } from "@/components/providers/auth-provider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "@/components/ui/toast";
import { EVENT_TYPES, type EventType } from "@/config/events";
import { createRemoteEvent } from "@/lib/services/events-api";
import {
  refreshBackendEvents,
  upsertSyncedEvent,
} from "@/lib/services/events-store";
import type { ValidatedEventForm } from "@/lib/validators/event";
import type { EventFormValues } from "@/types/event";

const INITIAL_DRAFT: EventFormValues = {
  title: "",
  eventType: "Donation",
  eventDate: undefined,
  location: "",
  thumbnailUrl: "",
  description: "",
};

function getInitials(name: string): string {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return letters || "GT";
}

function parseInitialEventType(raw: string | null): EventType {
  if (raw && (EVENT_TYPES as readonly string[]).includes(raw)) {
    return raw as EventType;
  }
  return "Donation";
}

function CreateEventStudio() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const prefillKey = searchParams.toString();
  const initialDraft = React.useMemo<EventFormValues>(() => {
    const rawType = searchParams.get("type");
    const rawLocation = searchParams.get("location")?.trim() ?? "";
    const rawTitle = searchParams.get("title")?.trim() ?? "";

    return {
      ...INITIAL_DRAFT,
      eventType: parseInitialEventType(rawType),
      location: rawLocation,
      title: rawTitle,
    };
  }, [searchParams]);

  const [draft, setDraft] = React.useState<EventFormValues>(initialDraft);

  if (!user) return null;

  const handleCreateEvent = async (
    data: ValidatedEventForm,
  ): Promise<EventFieldErrors | void> => {
    const result = await createRemoteEvent({
      title: data.title,
      description: data.description,
      eventType: data.eventType,
      thumbnailUrl: data.thumbnailUrl,
      location: data.location,
      eventDate: data.eventDate.toISOString(),
      creatorEmail: user.email,
      creatorName: user.name,
      creatorPhotoURL: user.photoURL,
    });

    if (!result.ok) {
      const fieldErrors: EventFieldErrors = {};
      if (result.errors) {
        const mappedKeys = [
          "title",
          "eventType",
          "eventDate",
          "location",
          "thumbnailUrl",
          "description",
        ] as const;
        for (const key of mappedKeys) {
          if (result.errors[key]) {
            fieldErrors[key] = result.errors[key];
          }
        }
      }

      const firstError =
        Object.values(result.errors ?? {})[0] || result.message;

      toast.add({
        title: "Could not publish event",
        description: firstError,
        type: "error",
      });

      return fieldErrors;
    }

    upsertSyncedEvent(result.event);
    void refreshBackendEvents();

    toast.add({
      title: "Event published!",
      description: `"${result.event.title}" is now saved and live in Upcoming Events.`,
      type: "success",
    });

    router.push("/upcoming-events");
  };

  return (
    <div className="w-full bg-[#f4f9f6] pb-16 dark:bg-background">
      {/* Signature Deep Forest-Teal Banner Band (echoing TopHeader & Footer) */}
      <div className="relative overflow-hidden bg-brand-deep pt-8 pb-24 text-brand-deep-foreground sm:pt-10 sm:pb-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-20 size-96 rounded-full bg-emerald-400/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-1/4 size-80 rounded-full bg-primary/20 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/upcoming-events"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-xs font-semibold text-emerald-100 backdrop-blur-xs transition-colors hover:bg-white/15 hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>Back to Upcoming Events</span>
          </Link>

          <div className="mt-5 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-emerald-300 uppercase">
                <HeartHandshake className="size-3.5" aria-hidden="true" />
                <span>Organizer Studio</span>
              </p>

              <h1 className="mt-2 font-heading text-3xl leading-[1.12] font-extrabold tracking-tight text-white sm:text-[40px]">
                Create a{" "}
                <span className="text-emerald-300">Community Event</span>
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-emerald-50/80 sm:text-[15.5px]">
                Turn local compassion into organized action. Add your drive
                details and preview exactly how neighbors will see it before
                publishing.
              </p>
            </div>

            {/* Signed-in Organizer Identity Card */}
            <div className="flex items-center gap-3 self-start rounded-2xl border border-white/15 bg-white/8 px-4 py-3 backdrop-blur-md lg:self-auto">
              <Avatar className="size-10 ring-2 ring-emerald-300/40">
                <AvatarImage src={user.photoURL} alt={user.name} />
                <AvatarFallback className="bg-emerald-400/20 text-xs font-bold text-emerald-100">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-[11px] font-medium tracking-wide text-emerald-200/80 uppercase">
                  Publishing as Organizer
                </p>
                <p className="truncate font-heading text-sm font-bold text-white">
                  {user.name}
                </p>
                <p className="truncate text-xs text-emerald-100/75">
                  {user.email}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Overlapping 2-Column Split Studio Workspace */}
      <div className="relative z-20 mx-auto -mt-14 max-w-7xl px-4 sm:-mt-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left: Structured 3-Step Event Form */}
          <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-[0_24px_55px_-16px_rgba(10,61,49,0.14)] sm:p-8 lg:col-span-7 dark:shadow-[0_24px_55px_-16px_rgba(0,0,0,0.45)]">
            <EventForm
              key={prefillKey || "default"}
              mode="create"
              creatorEmail={user.email}
              initialValues={initialDraft}
              onDraftChange={setDraft}
              onSubmit={handleCreateEvent}
            />
          </div>

          {/* Right: Sticky Live Event Card Preview & Readiness Meter */}
          <div className="lg:col-span-5">
            <LiveEventPreview draft={draft} organizer={user} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function CreateEventView() {
  return (
    <ProtectedRoute
      fallback={<CreateEventSkeleton />}
      redirectMessage="Please sign in to create a community event."
    >
      <CreateEventStudio />
    </ProtectedRoute>
  );
}
