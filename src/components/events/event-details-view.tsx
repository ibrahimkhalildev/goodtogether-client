"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  differenceInCalendarDays,
  format,
  isBefore,
  startOfDay,
} from "date-fns";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarCheck2,
  CalendarX2,
  Check,
  CheckCircle2,
  Clock,
  FolderKanban,
  HeartHandshake,
  ImageOff,
  Loader2,
  MapPin,
  Pencil,
  Share2,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  UserMinus,
  Users,
} from "lucide-react";
import { DeleteEventDialog } from "@/components/events/delete-event-dialog";
import { EditEventDialog } from "@/components/events/edit-event-dialog";
import { EventCard } from "@/components/events/event-card";
import { EventDetailsSkeleton } from "@/components/events/event-details-skeleton";
import { useAuth } from "@/components/providers/auth-provider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  EVENT_TYPE_HIGHLIGHTS,
  JOIN_PARTICIPATION_ROLES,
} from "@/config/events";
import { useEventDetails, useEventSlugMap } from "@/hooks/use-event-details";
import { getEventHref } from "@/lib/events/slug";
import {
  joinRemoteEvent,
  leaveRemoteEvent,
} from "@/lib/services/events-api";
import {
  recordSyncedJoin,
  refreshEventParticipants,
  refreshUserJoinedEvents,
  removeSyncedJoin,
  syncSingleRemoteEvent,
} from "@/lib/services/events-store";
import { cn } from "@/lib/utils";
import type { JoinParticipationRole } from "@/types/event";

interface EventDetailsViewProps {
  eventId: string;
}

const VOLUNTEER_GUIDELINES = [
  "Arrive 10–15 minutes early for organizer briefing",
  "Free, open, and non-commercial community service",
  "Organizer details verified through GoodTogether",
  "Bring drinking water and weather-appropriate attire",
] as const;

function getInitials(name: string): string {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return letters || "GT";
}

function getCountdownLabel(eventDate: Date): string {
  const diff = differenceInCalendarDays(
    startOfDay(eventDate),
    startOfDay(new Date()),
  );
  if (diff < 0) return "Completed";
  if (diff === 0) return "Happening Today";
  if (diff === 1) return "Tomorrow";
  if (diff < 7) return `In ${diff} days`;
  const weeks = Math.round(diff / 7);
  if (diff < 30) return weeks === 1 ? "In 1 week" : `In ${weeks} weeks`;
  return format(eventDate, "MMM d");
}

export function EventDetailsView({ eventId }: EventDetailsViewProps) {
  const router = useRouter();
  const { user, isAuthenticated, isPending: isAuthPending } = useAuth();
  const {
    event,
    relatedEvents,
    isJoined,
    joinRecord,
    eventParticipants,
    isLoading,
  } = useEventDetails(eventId, user?.email);

  const [selectedRole, setSelectedRole] =
    React.useState<JoinParticipationRole>("Volunteer");
  const [isJoining, setIsJoining] = React.useState(false);
  const [isLeaving, setIsLeaving] = React.useState(false);
  const [copiedLink, setCopiedLink] = React.useState(false);
  const [isEditOpen, setIsEditOpen] = React.useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const [brokenImageUrl, setBrokenImageUrl] = React.useState<string | null>(
    null,
  );

  const slugMap = useEventSlugMap();
  const canonicalHref = event ? getEventHref(event, slugMap) : "";

  React.useLayoutEffect(() => {
    return () => {
      setIsEditOpen(false);
      setIsDeleteOpen(false);
    };
  }, []);

  React.useEffect(() => {
    if (!event || !canonicalHref || typeof window === "undefined") return;
    if (window.location.pathname !== canonicalHref) {
      const nextUrl = `${canonicalHref}${window.location.search}${window.location.hash}`;
      window.history.replaceState(window.history.state, "", nextUrl);
    }
    document.title = `${event.title} — GoodTogether`;
  }, [event, canonicalHref]);

  React.useEffect(() => {
    if (!copiedLink) return;
    const timer = window.setTimeout(() => setCopiedLink(false), 2200);
    return () => window.clearTimeout(timer);
  }, [copiedLink]);

  if (isLoading) {
    return <EventDetailsSkeleton />;
  }

  if (!event) {
    return (
      <div className="w-full bg-[#f4f9f6] pb-16 dark:bg-background">
        <div className="relative overflow-hidden bg-brand-deep pt-10 pb-24 text-brand-deep-foreground sm:pt-12 sm:pb-28">
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Link
              href="/upcoming-events"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-xs font-semibold text-emerald-100 backdrop-blur-xs transition-colors hover:bg-white/15 hover:text-white"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              <span>Back to Upcoming Events</span>
            </Link>
            <h1 className="mt-5 font-heading text-3xl font-extrabold tracking-tight text-white sm:text-[40px]">
              Event Not Found
            </h1>
            <p className="mt-2 max-w-xl text-sm text-emerald-50/80 sm:text-[15px]">
              This community drive may have been removed by its organizer or the
              link is no longer valid.
            </p>
          </div>
        </div>

        <div className="relative z-20 mx-auto -mt-14 max-w-3xl px-4 sm:-mt-16 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center shadow-[0_24px_55px_-16px_rgba(10,61,49,0.14)]">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <CalendarX2 className="size-7" aria-hidden="true" />
            </span>

            <h2 className="mt-4 font-heading text-xl font-bold text-brand-deep dark:text-emerald-50">
              We couldn&apos;t locate this community event
            </h2>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              Explore all active upcoming social service drives near you or host
              a new community event of your own.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button
                nativeButton={false}
                render={<Link href="/upcoming-events" />}
                className="h-11 gap-2 rounded-xl border border-white/10 bg-brand-deep px-6 text-sm font-semibold text-brand-deep-foreground shadow-sm hover:bg-brand-deep/90 dark:border-emerald-300/20"
              >
                <span>Browse Upcoming Events</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>

              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/" />}
                className="h-11 rounded-xl border-primary/25 px-5 text-sm font-semibold text-brand-deep hover:bg-accent hover:text-primary dark:text-emerald-100"
              >
                Back to Home
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const parsedDate = new Date(event.eventDate);
  const todayStart = startOfDay(new Date());
  const isPast = isBefore(startOfDay(parsedDate), todayStart);
  const monthShort = format(parsedDate, "MMM");
  const dayNumber = format(parsedDate, "dd");
  const fullFormattedDate = format(parsedDate, "EEEE, dd MMMM yyyy");
  const shortFormattedDate = format(parsedDate, "EEE, dd MMM yyyy");
  const createdFormatted = format(new Date(event.createdAt), "dd MMM yyyy");
  const countdownLabel = getCountdownLabel(parsedDate);

  const isCreator = Boolean(
    user?.email &&
      event.creatorEmail.trim().toLowerCase() ===
        user.email.trim().toLowerCase(),
  );
  const isImageBroken = brokenImageUrl === event.thumbnailUrl;
  const highlights = EVENT_TYPE_HIGHLIGHTS[event.eventType] ?? [];
  const otherVolunteerCount = Math.max(
    0,
    event.participantsCount - eventParticipants.length,
  );
  const isActionBusy = isJoining || isLeaving || isAuthPending;

  const handleShareEvent = async () => {
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${canonicalHref}`
        : canonicalHref;

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      toast.add({
        title: "Event link copied",
        description: "Share this link with friends and neighbors to join in.",
        type: "info",
      });
    } catch {
      toast.add({
        title: "Copy failed",
        description: "Please copy the page URL from your browser address bar.",
        type: "error",
      });
    }
  };

  const handleJoinEvent = async () => {
    if (isActionBusy || isPast || isJoined) return;

    if (!isAuthenticated || !user) {
      toast.add({
        title: "Sign in to join this event",
        description:
          "Please log in to confirm your volunteer spot. You will be brought right back here.",
        type: "info",
      });
      router.push(
        `/login?callbackUrl=${encodeURIComponent(canonicalHref)}`,
      );
      return;
    }

    setIsJoining(true);

    try {
      const result = await joinRemoteEvent(
        {
          eventId: event.id,
          userEmail: user.email,
          userName: user.name,
          userPhotoURL: user.photoURL,
          role: selectedRole,
        },
        event,
      );

      if (!result.ok) {
        toast.add({
          title:
            result.status === 409
              ? "Already joined"
              : "Could not join event",
          description: result.message,
          type: result.status === 409 ? "info" : "error",
        });

        if (result.status === 409) {
          void refreshUserJoinedEvents(user.email);
          void refreshEventParticipants(event.id);
          void syncSingleRemoteEvent(event.id);
        }
        return;
      }

      recordSyncedJoin(result.record, result.event);

      toast.add({
        title: "You've joined the event!",
        description: `Confirmed as ${result.record.role} for "${result.event.title}".`,
        type: "success",
      });
    } finally {
      setIsJoining(false);
    }
  };

  const handleLeaveEvent = async () => {
    if (isActionBusy || !isAuthenticated || !user || !isJoined) return;

    setIsLeaving(true);

    try {
      const result = await leaveRemoteEvent(event.id, user.email);
      if (!result.ok) {
        toast.add({
          title: "Could not update participation",
          description: result.message,
          type: "error",
        });

        if (result.status === 404) {
          removeSyncedJoin(event.id, user.email);
          void refreshUserJoinedEvents(user.email);
          void refreshEventParticipants(event.id);
        }
        return;
      }

      removeSyncedJoin(
        event.id,
        user.email,
        result.event,
        result.participantsCount,
      );

      toast.add({
        title: "Participation cancelled",
        description: `You have left "${event.title}". You can rejoin anytime before the drive.`,
        type: "info",
      });
    } finally {
      setIsLeaving(false);
    }
  };

  return (
    <div className="w-full bg-[#f4f9f6] pb-16 dark:bg-background">
      {/* Signature Deep Forest-Teal Event Banner */}
      <div className="relative overflow-hidden bg-brand-deep pt-8 pb-24 text-brand-deep-foreground sm:pt-10 sm:pb-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-20 size-96 rounded-full bg-emerald-400/14 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-1/4 size-80 rounded-full bg-primary/20 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Top Utility Navigation Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/upcoming-events"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-xs font-semibold text-emerald-100 backdrop-blur-xs transition-colors hover:bg-white/15 hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              <span>Back to Upcoming Events</span>
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              {isCreator && (
                <>
                  <button
                    type="button"
                    onClick={() => setIsEditOpen(true)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-emerald-300/35 bg-emerald-400/20 px-3.5 py-1.5 text-xs font-semibold text-emerald-100 backdrop-blur-xs transition-colors hover:bg-emerald-400/30 hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
                  >
                    <Pencil className="size-3.5" aria-hidden="true" />
                    <span>Edit Event</span>
                  </button>

                  <Link
                    href="/manage-events"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-xs font-semibold text-emerald-100 backdrop-blur-xs transition-colors hover:bg-white/15 hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
                  >
                    <FolderKanban className="size-3.5" aria-hidden="true" />
                    <span>Manage Events</span>
                  </Link>
                </>
              )}

              <button
                type="button"
                onClick={handleShareEvent}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-xs font-semibold text-emerald-100 backdrop-blur-xs transition-colors hover:bg-white/15 hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
              >
                {copiedLink ? (
                  <>
                    <Check
                      className="size-3.5 text-emerald-300"
                      aria-hidden="true"
                    />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="size-3.5" aria-hidden="true" />
                    <span>Share Drive</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Badges Row */}
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <Badge className="rounded-full border border-white/20 bg-white/12 px-3 py-1 text-xs font-semibold text-emerald-200 backdrop-blur-xs">
              {event.eventType}
            </Badge>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs font-semibold text-emerald-100 backdrop-blur-xs">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  isPast ? "bg-slate-400" : "animate-pulse bg-emerald-300",
                )}
              />
              {countdownLabel}
            </span>

            {isJoined && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/35 bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-100">
                <CheckCircle2 className="size-3.5 text-emerald-300" aria-hidden="true" />
                You&apos;ve Joined
              </span>
            )}
          </div>

          {/* Event Title */}
          <h1 className="mt-4 max-w-4xl font-heading text-3xl leading-[1.13] font-extrabold tracking-tight text-white sm:text-[40px] lg:text-[44px]">
            {event.title}
          </h1>

          {/* Quick Key Meta Strip */}
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-emerald-50/85">
            <span className="inline-flex items-center gap-2">
              <Calendar
                className="size-4 shrink-0 text-emerald-300"
                aria-hidden="true"
              />
              <span>{shortFormattedDate}</span>
            </span>

            <span className="inline-flex items-center gap-2">
              <MapPin
                className="size-4 shrink-0 text-emerald-300"
                aria-hidden="true"
              />
              <span>{event.location}</span>
            </span>

            <span className="inline-flex items-center gap-2">
              <Users
                className="size-4 shrink-0 text-emerald-300"
                aria-hidden="true"
              />
              <span>{event.participantsCount} volunteers joined</span>
            </span>
          </div>
        </div>
      </div>

      {/* Overlapping 2-Column Main Detail Workspace */}
      <div className="relative z-20 mx-auto -mt-14 max-w-7xl px-4 sm:-mt-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left 8 Columns: Media, Logistics, Story & Organizer */}
          <div className="space-y-6 lg:col-span-8">
            {/* 1. Hero Cover Image & Quick Logistics Strip */}
            <div className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_24px_55px_-16px_rgba(10,61,49,0.16)] dark:shadow-[0_24px_55px_-16px_rgba(0,0,0,0.48)]">
              <div className="relative aspect-video w-full overflow-hidden bg-muted">
                {isImageBroken ? (
                  <div className="flex h-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-brand-deep/12 via-primary/10 to-accent text-muted-foreground">
                    <ImageOff className="size-8 opacity-65" aria-hidden="true" />
                    <span className="text-sm font-medium">{event.eventType}</span>
                  </div>
                ) : (
                  <Image
                    src={event.thumbnailUrl}
                    alt={event.title}
                    fill
                    unoptimized
                    onError={() => setBrokenImageUrl(event.thumbnailUrl)}
                    className="object-cover"
                  />
                )}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent"
                />

                {/* Top-Left Category Badge */}
                <div className="absolute top-4 left-4">
                  <Badge className="rounded-full border border-white/20 bg-brand-deep/90 px-3.5 py-1 text-xs font-semibold text-white shadow-sm backdrop-blur-sm">
                    {event.eventType}
                  </Badge>
                </div>

                {/* Top-Right Signature Tear-Off Calendar Tile */}
                <div
                  aria-hidden="true"
                  className="absolute top-4 right-4 flex w-14 flex-col overflow-hidden rounded-xl bg-white text-center shadow-md ring-1 ring-black/10 dark:bg-card dark:ring-white/15"
                >
                  <span className="bg-brand-deep py-0.5 text-[10px] font-bold tracking-wider text-emerald-200 uppercase">
                    {monthShort}
                  </span>
                  <span className="py-1.5 font-heading text-lg leading-none font-extrabold text-brand-deep dark:text-emerald-50">
                    {dayNumber}
                  </span>
                </div>

                {/* Bottom-Left Status Pill */}
                <div className="absolute bottom-4 left-4 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/92 px-3 py-1 text-xs font-semibold text-brand-deep shadow-xs backdrop-blur-sm dark:bg-card/92 dark:text-emerald-200">
                    <span
                      className={cn(
                        "size-1.5 rounded-full",
                        isPast ? "bg-slate-400" : "bg-primary",
                      )}
                    />
                    {countdownLabel}
                  </span>
                </div>

                {/* Bottom-Right Turnout Pill */}
                <div className="absolute right-4 bottom-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur-xs">
                    <Users
                      className="size-3.5 text-emerald-300"
                      aria-hidden="true"
                    />
                    {event.participantsCount} joined
                  </span>
                </div>
              </div>

              {/* 3-Tile Event Logistics Bar */}
              <div className="grid grid-cols-1 divide-y divide-border/70 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                <div className="flex items-start gap-3 p-5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15">
                    <Calendar className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                      Event Date
                    </p>
                    <p className="mt-0.5 font-heading text-sm font-bold text-brand-deep dark:text-emerald-50">
                      {shortFormattedDate}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {countdownLabel}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15">
                    <MapPin className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                      Meeting Venue
                    </p>
                    <p className="mt-0.5 truncate font-heading text-sm font-bold text-brand-deep dark:text-emerald-50">
                      {event.location}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      In-person local drive
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-deep text-emerald-200">
                    <Users className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                      Volunteers
                    </p>
                    <p className="mt-0.5 font-heading text-sm font-bold text-brand-deep dark:text-emerald-50">
                      {event.participantsCount} Confirmed
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {isPast ? "Drive completed" : "Open to neighbors"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. About This Event & What to Expect */}
            <article className="rounded-3xl border border-border/80 bg-card p-6 shadow-[0_14px_35px_-16px_rgba(10,61,49,0.12)] sm:p-8 dark:shadow-[0_14px_35px_-16px_rgba(0,0,0,0.4)]">
              <div className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-deep text-emerald-200 shadow-2xs">
                  <HeartHandshake className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-heading text-lg font-extrabold tracking-tight text-brand-deep sm:text-xl dark:text-emerald-50">
                    About This Initiative
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Mission summary and community impact details
                  </p>
                </div>
              </div>

              <p className="mt-5 whitespace-pre-line text-[15px] leading-[1.8] text-foreground/85">
                {event.description}
              </p>

              {highlights.length > 0 && (
                <div className="mt-7 border-t border-border/75 pt-6">
                  <h3 className="font-heading text-sm font-bold tracking-wide text-brand-deep uppercase dark:text-emerald-200">
                    What to Expect ({event.eventType})
                  </h3>

                  <ul className="mt-4 space-y-3">
                    {highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground"
                      >
                        <CheckCircle2
                          className="mt-0.5 size-4 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </article>

            {/* 3. Organizer & Confirmed Volunteers Card */}
            <section
              aria-label="Event organizer and community participants"
              className="rounded-3xl border border-border/80 bg-card p-6 shadow-[0_14px_35px_-16px_rgba(10,61,49,0.12)] sm:p-8 dark:shadow-[0_14px_35px_-16px_rgba(0,0,0,0.4)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
                    <ShieldCheck className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-heading text-lg font-extrabold tracking-tight text-brand-deep sm:text-xl dark:text-emerald-50">
                      Organized By
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Published on {createdFormatted}
                    </p>
                  </div>
                </div>

                {isCreator && (
                  <Badge className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                    Your Event
                  </Badge>
                )}
              </div>

              <div className="mt-5 flex flex-col justify-between gap-4 rounded-2xl border border-border/75 bg-muted/35 p-4 sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-center gap-3.5">
                  <Avatar className="size-12 ring-2 ring-primary/20">
                    <AvatarImage
                      src={event.creatorPhotoURL}
                      alt={event.creatorName}
                    />
                    <AvatarFallback className="bg-primary/15 font-heading text-sm font-bold text-primary">
                      {getInitials(event.creatorName)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-heading text-base font-bold text-brand-deep dark:text-emerald-50">
                        {event.creatorName}
                      </p>
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary/12 px-2 py-0.5 text-[11px] font-semibold text-primary">
                        <ShieldCheck className="size-3" aria-hidden="true" />
                        Verified Host
                      </span>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      {event.creatorEmail}
                    </p>
                  </div>
                </div>

                {isCreator && (
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsEditOpen(true)}
                      className="h-9.5 shrink-0 cursor-pointer gap-1.5 rounded-xl border-primary/25 bg-background px-4 text-xs font-semibold text-brand-deep hover:border-brand-deep/40 hover:bg-accent hover:text-primary dark:text-emerald-100"
                    >
                      <Pencil className="size-3.5" aria-hidden="true" />
                      <span>Edit Event</span>
                    </Button>

                    <Button
                      type="button"
                      variant="destructive"
                      onClick={() => setIsDeleteOpen(true)}
                      className="h-9.5 shrink-0 cursor-pointer gap-1.5 rounded-xl px-4 text-xs font-semibold"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </Button>
                  </div>
                )}
              </div>

              {/* Community Participants Roster */}
              <div className="mt-6 border-t border-border/75 pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-heading text-sm font-bold text-brand-deep dark:text-emerald-50">
                    Community Volunteers ({event.participantsCount})
                  </h3>
                  <span className="text-xs text-muted-foreground">
                    {isJoined
                      ? "You are listed on this volunteer roster"
                      : "Join to add your name to this drive"}
                  </span>
                </div>

                <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                  {eventParticipants.map((participant) => {
                    const isCurrentUser = Boolean(
                      (joinRecord && participant.id === joinRecord.id) ||
                        (user?.email &&
                          participant.userEmail &&
                          participant.userEmail.toLowerCase() ===
                            user.email.trim().toLowerCase()),
                    );
                    return (
                      <div
                        key={participant.id}
                        className={cn(
                          "inline-flex items-center gap-2 rounded-full border py-1 pr-3 pl-1.5 text-xs",
                          isCurrentUser
                            ? "border-primary/35 bg-primary/10 text-brand-deep dark:text-emerald-100"
                            : "border-border/80 bg-muted/45 text-foreground/90",
                        )}
                      >
                        <Avatar className="size-6 ring-1 ring-primary/25">
                          <AvatarImage
                            src={participant.userPhotoURL}
                            alt={participant.userName}
                          />
                          <AvatarFallback className="bg-primary/15 text-[10px] font-bold text-primary">
                            {getInitials(participant.userName)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-semibold">
                          {participant.userName}
                          {isCurrentUser ? " (You)" : ""}
                        </span>
                        <span className="rounded-full bg-background/80 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                          {participant.role}
                        </span>
                      </div>
                    );
                  })}

                  {eventParticipants.length === 0 &&
                    otherVolunteerCount === 0 && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-border bg-muted/35 px-3 py-1.5 text-xs font-medium text-muted-foreground">
                        <Users
                          className="size-3.5 text-primary"
                          aria-hidden="true"
                        />
                        No volunteers have joined yet — be the first!
                      </span>
                    )}

                  {otherVolunteerCount > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-muted/40 px-3 py-1.5 text-xs font-medium text-muted-foreground">
                      <Users
                        className="size-3.5 text-primary"
                        aria-hidden="true"
                      />
                      {eventParticipants.length > 0
                        ? `+${otherVolunteerCount} more local volunteers`
                        : `${otherVolunteerCount} local volunteers confirmed`}
                    </span>
                  )}
                </div>
              </div>
            </section>
          </div>

          {/* Right 4 Columns: Sticky Join Event Action Card & Volunteer Guidelines */}
          <aside
            aria-label="Join community event"
            className="space-y-5 lg:sticky lg:top-24 lg:col-span-4"
          >
            {/* Primary Join Action Card */}
            <div className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_24px_55px_-16px_rgba(10,61,49,0.16)] dark:shadow-[0_24px_55px_-16px_rgba(0,0,0,0.48)]">
              {/* Top Status Strip */}
              <div className="flex items-center justify-between border-b border-border/75 bg-muted/45 px-5 py-3">
                <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-brand-deep uppercase dark:text-emerald-200">
                  <span
                    className={cn(
                      "size-2 rounded-full",
                      isPast
                        ? "bg-slate-400"
                        : isJoined
                          ? "bg-primary"
                          : "animate-pulse bg-primary",
                    )}
                  />
                  {isPast
                    ? "Event Completed"
                    : isJoined
                      ? "Spot Confirmed"
                      : "Open for Volunteers"}
                </span>

                <span className="text-[11px] font-semibold text-primary">
                  {isPast ? "Archived" : "Free to Join"}
                </span>
              </div>

              <div className="space-y-5 p-6">
                <div>
                  <h2 className="font-heading text-xl font-extrabold tracking-tight text-brand-deep dark:text-emerald-50">
                    {isPast
                      ? "This Drive Has Ended"
                      : isJoined
                        ? "You're Part of This Drive!"
                        : "Join This Community Drive"}
                  </h2>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">
                    {isPast
                      ? "Thank you to all local citizens who participated. Browse upcoming events to join our next initiative."
                      : isJoined
                        ? "Your volunteer spot is confirmed. We look forward to seeing you at the venue."
                        : "Reserve your volunteer spot in one click and help create measurable impact in your neighborhood."}
                  </p>
                </div>

                {/* Compact Schedule & Turnout Box */}
                <div className="space-y-2.5 rounded-2xl border border-border/75 bg-muted/35 p-4 text-xs">
                  <div className="flex items-center gap-2.5">
                    <Calendar
                      className="size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span className="font-semibold text-foreground">
                      {fullFormattedDate}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <MapPin
                      className="size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span className="truncate font-medium text-foreground/85">
                      {event.location}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-2.5">
                    <span className="inline-flex items-center gap-2 font-medium text-muted-foreground">
                      <Users
                        className="size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      Confirmed Volunteers
                    </span>
                    <span className="rounded-full bg-brand-deep px-2.5 py-0.5 font-heading text-xs font-bold text-brand-deep-foreground">
                      {event.participantsCount}
                    </span>
                  </div>
                </div>

                {/* Join / Joined / Closed Control States */}
                {isPast ? (
                  <div className="space-y-3">
                    <Button
                      type="button"
                      disabled
                      className="h-12 w-full rounded-xl bg-muted text-sm font-semibold text-muted-foreground"
                    >
                      <Clock className="size-4" aria-hidden="true" />
                      <span>Registration Closed</span>
                    </Button>

                    <Button
                      nativeButton={false}
                      render={<Link href="/upcoming-events" />}
                      className="h-11 w-full gap-2 rounded-xl border border-white/10 bg-brand-deep text-sm font-semibold text-brand-deep-foreground hover:bg-brand-deep/90 dark:border-emerald-300/20"
                    >
                      <span>Explore Upcoming Events</span>
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                ) : isAuthenticated && isJoined && joinRecord ? (
                  <div className="space-y-3">
                    {/* Confirmed Join Receipt */}
                    <div className="rounded-2xl border border-primary/25 bg-primary/10 p-4">
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="mt-0.5 size-5 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="font-heading text-sm font-bold text-brand-deep dark:text-emerald-100">
                            Joined as {joinRecord.role}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            Confirmed on{" "}
                            {format(
                              new Date(joinRecord.joinedAt),
                              "dd MMM yyyy 'at' h:mm a",
                            )}
                          </p>
                        </div>
                      </div>
                    </div>

                    <Button
                      nativeButton={false}
                      render={<Link href="/joined-events" />}
                      className="h-11 w-full gap-2 rounded-xl border border-white/10 bg-brand-deep text-sm font-semibold text-brand-deep-foreground shadow-xs transition-all hover:bg-brand-deep/90 dark:border-emerald-300/20"
                    >
                      <CalendarCheck2 className="size-4" aria-hidden="true" />
                      <span>View My Joined Events</span>
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      disabled={isActionBusy}
                      onClick={handleLeaveEvent}
                      className="h-10 w-full cursor-pointer gap-2 rounded-xl border-border text-xs font-semibold text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                    >
                      {isLeaving ? (
                        <>
                          <Loader2
                            className="size-3.5 animate-spin"
                            aria-hidden="true"
                          />
                          <span>Updating participation...</span>
                        </>
                      ) : (
                        <>
                          <UserMinus
                            className="size-3.5"
                            aria-hidden="true"
                          />
                          <span>Cancel Participation</span>
                        </>
                      )}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Optional Participation Role Picker */}
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-foreground">
                        How would you like to help?
                      </p>
                      <div
                        role="radiogroup"
                        aria-label="Choose participation role"
                        className="grid grid-cols-1 gap-2"
                      >
                        {JOIN_PARTICIPATION_ROLES.map((item) => {
                          const active = selectedRole === item.value;
                          return (
                            <button
                              key={item.value}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              disabled={isActionBusy}
                              onClick={() => setSelectedRole(item.value)}
                              className={cn(
                                "flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-all",
                                active
                                  ? "border-brand-deep bg-accent/65 text-brand-deep shadow-2xs dark:border-primary dark:text-emerald-100"
                                  : "border-border/80 bg-background/80 text-foreground/85 hover:border-primary/40 hover:bg-accent/35",
                              )}
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-semibold">
                                  {item.label}
                                </p>
                                <p className="text-[11px] text-muted-foreground">
                                  {item.hint}
                                </p>
                              </div>
                              <span
                                aria-hidden="true"
                                className={cn(
                                  "flex size-4 shrink-0 items-center justify-center rounded-full border",
                                  active
                                    ? "border-brand-deep bg-brand-deep text-white dark:border-primary dark:bg-primary dark:text-primary-foreground"
                                    : "border-muted-foreground/40",
                                )}
                              >
                                {active && <Check className="size-2.5" />}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Primary Join Event Button */}
                    <Button
                      type="button"
                      disabled={isActionBusy}
                      onClick={handleJoinEvent}
                      className="h-12 w-full cursor-pointer gap-2 rounded-xl border border-white/10 bg-brand-deep text-sm font-semibold text-brand-deep-foreground shadow-md transition-all hover:bg-brand-deep/90 focus-visible:ring-brand-deep/40 disabled:cursor-not-allowed dark:border-emerald-300/25 dark:hover:bg-brand-deep/80"
                    >
                      {isJoining ? (
                        <>
                          <Loader2
                            className="size-4 animate-spin"
                            aria-hidden="true"
                          />
                          <span>Confirming your spot...</span>
                        </>
                      ) : (
                        <>
                          <UserCheck className="size-4" aria-hidden="true" />
                          <span>Join Event</span>
                          <ArrowRight className="size-4" aria-hidden="true" />
                        </>
                      )}
                    </Button>

                    {/* Contextual Auth / Identity Footnote */}
                    {isAuthenticated && user ? (
                      <p className="flex items-center justify-center gap-1.5 text-center text-[11.5px] text-muted-foreground">
                        <ShieldCheck
                          className="size-3.5 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <span className="truncate">
                          Joining as{" "}
                          <span className="font-semibold text-foreground">
                            {user.name}
                          </span>
                        </span>
                      </p>
                    ) : !isAuthPending ? (
                      <p className="rounded-xl border border-primary/15 bg-accent/55 px-3 py-2 text-center text-[11.5px] leading-relaxed text-muted-foreground">
                        Sign in required to confirm your volunteer spot — you
                        will return directly to this event.
                      </p>
                    ) : null}
                  </div>
                )}

                {/* Secondary Utility Actions */}
                <div className="grid grid-cols-2 gap-2 border-t border-border/70 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleShareEvent}
                    className="h-9.5 cursor-pointer gap-1.5 rounded-xl border-primary/25 text-xs font-semibold text-brand-deep hover:border-brand-deep/40 hover:bg-accent hover:text-primary dark:text-emerald-100"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="size-3.5" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="size-3.5" aria-hidden="true" />
                        <span>Share</span>
                      </>
                    )}
                  </Button>

                  <Button
                    variant="outline"
                    nativeButton={false}
                    render={<Link href="/upcoming-events" />}
                    className="h-9.5 gap-1.5 rounded-xl border-border text-xs font-semibold text-foreground/85 hover:bg-accent hover:text-primary"
                  >
                    <span>All Events</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Volunteer Guidelines Card */}
            <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-[0_14px_35px_-16px_rgba(10,61,49,0.12)]">
              <div className="flex items-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-lg bg-primary/12 text-primary">
                  <Sparkles className="size-3.5" aria-hidden="true" />
                </span>
                <h3 className="font-heading text-sm font-bold text-brand-deep dark:text-emerald-50">
                  Volunteer Guidelines
                </h3>
              </div>

              <ul className="mt-3.5 space-y-2.5">
                {VOLUNTEER_GUIDELINES.map((guideline) => (
                  <li
                    key={guideline}
                    className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"
                  >
                    <CheckCircle2
                      className="mt-0.5 size-3.5 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>{guideline}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        {/* Related Upcoming Community Drives */}
        {relatedEvents.length > 0 && (
          <section
            aria-label="More upcoming community events"
            className="mt-14 border-t border-border/80 pt-10"
          >
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
                  Keep Making an Impact
                </p>
                <h2 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-brand-deep sm:text-[28px] dark:text-emerald-50">
                  More Upcoming Community Drives
                </h2>
              </div>

              <Link
                href="/upcoming-events"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-brand-deep dark:hover:text-emerald-300"
              >
                <span>View All Upcoming Events</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {relatedEvents.map((related) => (
                <EventCard key={related.id} event={related} />
              ))}
            </div>
          </section>
        )}
      </div>

      {isCreator && user && (
        <>
          <EditEventDialog
            event={isEditOpen ? event : null}
            requesterEmail={user.email}
            onOpenChange={setIsEditOpen}
          />
          <DeleteEventDialog
            event={isDeleteOpen ? event : null}
            requesterEmail={user.email}
            onOpenChange={setIsDeleteOpen}
            onDeleted={() => router.replace("/manage-events")}
          />
        </>
      )}
    </div>
  );
}
