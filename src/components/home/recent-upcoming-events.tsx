"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { differenceInCalendarDays, format, startOfDay } from "date-fns";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CalendarPlus,
  CalendarSearch,
  CheckCircle2,
  Flame,
  ImageOff,
  MapPin,
  Users,
} from "lucide-react";
import { EventCard } from "@/components/events/event-card";
import { EventCardSkeleton } from "@/components/events/upcoming-events-skeleton";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EVENT_TYPES, type EventType } from "@/config/events";
import { useJoinedEventIds } from "@/hooks/use-event-details";
import { useUpcomingEvents } from "@/hooks/use-upcoming-events";
import { cn } from "@/lib/utils";
import type { CommunityEvent } from "@/types/event";

const MAX_RECENT_EVENTS = 6;

function getCountdownLabel(eventDate: Date): string {
  const diff = differenceInCalendarDays(
    startOfDay(eventDate),
    startOfDay(new Date()),
  );
  if (diff <= 0) return "Happening Today";
  if (diff === 1) return "Tomorrow";
  if (diff < 7) return `In ${diff} days`;
  const weeks = Math.round(diff / 7);
  if (diff < 30) return weeks === 1 ? "In 1 week" : `In ${weeks} weeks`;
  return format(eventDate, "MMM d");
}

function FeaturedUpcomingCard({
  event,
  isJoined,
}: {
  event: CommunityEvent;
  isJoined: boolean;
}) {
  const [brokenUrl, setBrokenUrl] = React.useState<string | null>(null);
  const parsedDate = React.useMemo(
    () => new Date(event.eventDate),
    [event.eventDate],
  );
  const monthShort = format(parsedDate, "MMM");
  const dayNumber = format(parsedDate, "dd");
  const fullFormattedDate = format(parsedDate, "EEE, dd MMM yyyy");
  const countdown = getCountdownLabel(parsedDate);
  const isImageBroken = brokenUrl === event.thumbnailUrl;

  return (
    <article className="group grid grid-cols-1 overflow-hidden rounded-3xl border border-brand-deep/20 bg-brand-deep text-brand-deep-foreground shadow-[0_26px_58px_-20px_rgba(10,61,49,0.46)] transition-all duration-300 hover:-translate-y-0.5 lg:grid-cols-12 dark:border-emerald-300/20 dark:shadow-[0_26px_58px_-20px_rgba(0,0,0,0.65)]">
      {/* Left: Editorial Cover Visual (7 cols) */}
      <div className="relative min-h-[250px] overflow-hidden bg-muted sm:min-h-[300px] lg:col-span-7 lg:min-h-[360px]">
        {isImageBroken ? (
          <div className="flex h-full min-h-[250px] flex-col items-center justify-center gap-2 bg-gradient-to-br from-brand-deep/30 via-primary/20 to-emerald-950/60 text-emerald-100/80">
            <ImageOff className="size-8 opacity-70" aria-hidden="true" />
            <span className="text-sm font-medium">{event.eventType}</span>
          </div>
        ) : (
          <Image
            src={event.thumbnailUrl}
            alt={event.title}
            fill
            unoptimized
            onError={() => setBrokenUrl(event.thumbnailUrl)}
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent lg:bg-gradient-to-r lg:from-black/25 lg:via-transparent lg:to-brand-deep/40"
        />

        {/* Top-Left: Happening Next + Category Badges */}
        <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-[11px] font-bold tracking-wide text-primary-foreground shadow-sm">
            <span className="size-1.5 animate-pulse rounded-full bg-white" />
            Up Next
          </span>
          <Badge className="rounded-full border border-white/20 bg-brand-deep/90 px-3 py-1 text-[11px] font-semibold text-white shadow-sm backdrop-blur-sm">
            {event.eventType}
          </Badge>
        </div>

        {/* Top-Right: Signature Tear-Off Calendar Tile */}
        <div
          aria-hidden="true"
          className="absolute top-4 right-4 flex w-13 flex-col overflow-hidden rounded-xl bg-white text-center shadow-md ring-1 ring-black/10 dark:bg-card dark:ring-white/15"
        >
          <span className="bg-brand-deep py-0.5 text-[9.5px] font-bold tracking-wider text-emerald-200 uppercase">
            {monthShort}
          </span>
          <span className="py-1.5 font-heading text-lg leading-none font-extrabold text-brand-deep dark:text-emerald-50">
            {dayNumber}
          </span>
        </div>

        {/* Bottom-Left: Countdown & Joined Indicator */}
        <div className="absolute bottom-4 left-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/94 px-3 py-1 text-xs font-semibold text-brand-deep shadow-xs backdrop-blur-sm dark:bg-card/94 dark:text-emerald-200">
            <span className="size-1.5 rounded-full bg-primary" />
            {countdown}
          </span>

          {isJoined && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground shadow-xs">
              <CheckCircle2 className="size-3.5" aria-hidden="true" />
              Joined
            </span>
          )}
        </div>
      </div>

      {/* Right: Deep Forest-Teal Spotlight Story Panel (5 cols) */}
      <div className="relative flex flex-col justify-between overflow-hidden p-6 sm:p-8 lg:col-span-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 size-64 rounded-full bg-emerald-400/18 blur-3xl"
        />

        <div className="relative z-10">
          <p className="text-[11px] font-semibold tracking-[0.14em] text-emerald-300 uppercase">
            Featured Upcoming Drive
          </p>

          <h3 className="mt-2.5 line-clamp-2 font-heading text-2xl leading-[1.2] font-extrabold tracking-tight text-white sm:text-[26px]">
            <Link
              href={`/events/${event.id}`}
              className="outline-none hover:text-emerald-200 focus-visible:underline"
            >
              {event.title}
            </Link>
          </h3>

          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-emerald-50/80">
            {event.description}
          </p>

          {/* Compact Glassmorphic Logistics Box */}
          <div className="mt-5 space-y-2.5 rounded-2xl border border-white/12 bg-white/7 p-4 text-xs text-emerald-50/90 backdrop-blur-xs">
            <div className="flex items-center gap-2.5">
              <Calendar
                className="size-3.5 shrink-0 text-emerald-300"
                aria-hidden="true"
              />
              <span className="font-semibold text-white">
                {fullFormattedDate}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <MapPin
                className="size-3.5 shrink-0 text-emerald-300"
                aria-hidden="true"
              />
              <span className="truncate">{event.location}</span>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
              <span className="inline-flex items-center gap-1.5 text-emerald-100/80">
                <Users
                  className="size-3.5 shrink-0 text-emerald-300"
                  aria-hidden="true"
                />
                {event.participantsCount} volunteers joined
              </span>
              <span className="truncate text-[11px] text-emerald-200/75">
                By {event.creatorName}
              </span>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-6 flex items-center gap-3">
          <Button
            nativeButton={false}
            render={<Link href={`/events/${event.id}`} />}
            className="h-11 flex-1 gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90"
          >
            <span>{isJoined ? "View Joined Event" : "View Event & Join"}</span>
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Button>
        </div>
      </div>
    </article>
  );
}

function HorizontalUpcomingCard({
  event,
  isJoined,
}: {
  event: CommunityEvent;
  isJoined: boolean;
}) {
  const [brokenUrl, setBrokenUrl] = React.useState<string | null>(null);
  const parsedDate = React.useMemo(
    () => new Date(event.eventDate),
    [event.eventDate],
  );
  const monthShort = format(parsedDate, "MMM");
  const dayNumber = format(parsedDate, "dd");
  const fullFormattedDate = format(parsedDate, "EEE, dd MMM yyyy");
  const countdown = getCountdownLabel(parsedDate);
  const isImageBroken = brokenUrl === event.thumbnailUrl;

  return (
    <article className="group grid grid-cols-1 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[0_14px_34px_-18px_rgba(10,61,49,0.16)] transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_22px_46px_-18px_rgba(10,61,49,0.22)] sm:grid-cols-12 dark:shadow-[0_14px_34px_-18px_rgba(0,0,0,0.45)]">
      {/* Left Thumbnail Strip */}
      <div className="relative aspect-video overflow-hidden bg-muted sm:col-span-5 sm:aspect-auto sm:min-h-[210px]">
        {isImageBroken ? (
          <div className="flex h-full flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-brand-deep/12 via-primary/10 to-accent text-muted-foreground">
            <ImageOff className="size-6 opacity-65" aria-hidden="true" />
            <span className="text-xs font-medium">{event.eventType}</span>
          </div>
        ) : (
          <Image
            src={event.thumbnailUrl}
            alt={event.title}
            fill
            unoptimized
            onError={() => setBrokenUrl(event.thumbnailUrl)}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent"
        />

        {/* Top-Left Category Badge */}
        <div className="absolute top-3 left-3">
          <Badge className="rounded-full border border-white/20 bg-brand-deep/90 px-2.5 py-0.5 text-[10.5px] font-semibold text-white shadow-sm backdrop-blur-sm">
            {event.eventType}
          </Badge>
        </div>

        {/* Top-Right Compact Tear-Off Tile */}
        <div
          aria-hidden="true"
          className="absolute top-3 right-3 flex w-11 flex-col overflow-hidden rounded-xl bg-white text-center shadow-md ring-1 ring-black/10 dark:bg-card dark:ring-white/15"
        >
          <span className="bg-brand-deep py-0.5 text-[9px] font-bold tracking-wider text-emerald-200 uppercase">
            {monthShort}
          </span>
          <span className="py-1 font-heading text-sm leading-none font-extrabold text-brand-deep dark:text-emerald-50">
            {dayNumber}
          </span>
        </div>

        {/* Bottom-Left Countdown + Joined */}
        <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/92 px-2.5 py-0.5 text-[10.5px] font-semibold text-brand-deep shadow-xs backdrop-blur-sm dark:bg-card/92 dark:text-emerald-200">
            <span className="size-1.5 rounded-full bg-primary" />
            {countdown}
          </span>
          {isJoined && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10.5px] font-semibold text-primary-foreground shadow-xs">
              <CheckCircle2 className="size-3" aria-hidden="true" />
              Joined
            </span>
          )}
        </div>
      </div>

      {/* Right Content Panel */}
      <div className="flex flex-col justify-between p-5 sm:col-span-7">
        <div>
          <h3 className="line-clamp-2 font-heading text-[17.5px] leading-[1.3] font-bold tracking-tight text-brand-deep transition-colors group-hover:text-primary dark:text-emerald-50 dark:group-hover:text-emerald-300">
            <Link
              href={`/events/${event.id}`}
              className="outline-none focus-visible:underline"
            >
              {event.title}
            </Link>
          </h3>

          <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
            {event.description}
          </p>

          <div className="mt-3.5 space-y-1.5 border-t border-border/70 pt-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <MapPin
                className="size-3.5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span className="truncate font-medium text-foreground/85">
                {event.location}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2">
                <Calendar
                  className="size-3.5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span className="font-medium text-foreground/85">
                  {fullFormattedDate}
                </span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-muted-foreground">
                <Users
                  className="size-3 text-primary"
                  aria-hidden="true"
                />
                {event.participantsCount}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 pt-1">
          <span className="min-w-0 truncate text-[11.5px] text-muted-foreground">
            By{" "}
            <span className="font-semibold text-foreground/85">
              {event.creatorName}
            </span>
          </span>

          <Button
            nativeButton={false}
            render={<Link href={`/events/${event.id}`} />}
            className="h-9 shrink-0 gap-1.5 rounded-xl border border-white/10 bg-brand-deep px-3.5 text-xs font-semibold text-brand-deep-foreground shadow-xs transition-all hover:bg-brand-deep/90 dark:border-emerald-300/20"
          >
            <span>View Event</span>
            <ArrowRight
              className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Button>
        </div>
      </div>
    </article>
  );
}

function RecentUpcomingSkeleton() {
  return (
    <div aria-label="Loading recent upcoming events" className="mt-8 space-y-6">
      <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-border/80 bg-card lg:grid-cols-12">
        <Skeleton className="min-h-[280px] rounded-none lg:col-span-7" />
        <div className="space-y-4 p-8 lg:col-span-5">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-8 w-5/6" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-11 w-full rounded-xl" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <EventCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

export function RecentUpcomingEvents() {
  const { user } = useAuth();
  const { events: allUpcoming, isLoading } = useUpcomingEvents();
  const joinedEventIds = useJoinedEventIds(user?.email);

  const [selectedType, setSelectedType] = React.useState<"all" | EventType>(
    "all",
  );

  const availableCategories = React.useMemo(() => {
    const counts = new Map<EventType, number>();
    for (const item of allUpcoming) {
      counts.set(item.eventType, (counts.get(item.eventType) ?? 0) + 1);
    }
    return EVENT_TYPES.filter((type) => (counts.get(type) ?? 0) > 0).map(
      (type) => ({
        type,
        count: counts.get(type) ?? 0,
      }),
    );
  }, [allUpcoming]);

  const visibleEvents = React.useMemo(() => {
    const filtered =
      selectedType === "all"
        ? allUpcoming
        : allUpcoming.filter((item) => item.eventType === selectedType);
    return filtered.slice(0, MAX_RECENT_EVENTS);
  }, [allUpcoming, selectedType]);

  // Balanced editorial distribution so there are zero orphaned grid cells:
  // 6 events -> 1 Spotlight + 3 Vertical Cards + 2 Horizontal Duo Cards
  // 5 events -> 1 Spotlight + 2 Horizontal + 2 Horizontal (4 Horizontal)
  // 4 events -> 1 Spotlight + 3 Vertical Cards
  // 3 events -> 1 Spotlight + 2 Horizontal Duo Cards
  // 2 events -> 2 Horizontal Duo Cards
  // 1 event  -> 1 Spotlight
  const layout = React.useMemo(() => {
    const count = visibleEvents.length;
    if (count === 0) {
      return {
        featured: null as CommunityEvent | null,
        gridCards: [] as CommunityEvent[],
        horizontalCards: [] as CommunityEvent[],
      };
    }
    if (count === 1) {
      return {
        featured: visibleEvents[0],
        gridCards: [],
        horizontalCards: [],
      };
    }
    if (count === 2) {
      return {
        featured: null,
        gridCards: [],
        horizontalCards: visibleEvents,
      };
    }
    if (count === 3) {
      return {
        featured: visibleEvents[0],
        gridCards: [],
        horizontalCards: visibleEvents.slice(1, 3),
      };
    }
    if (count === 4) {
      return {
        featured: visibleEvents[0],
        gridCards: visibleEvents.slice(1, 4),
        horizontalCards: [],
      };
    }
    if (count === 5) {
      return {
        featured: visibleEvents[0],
        gridCards: [],
        horizontalCards: visibleEvents.slice(1, 5),
      };
    }
    return {
      featured: visibleEvents[0],
      gridCards: visibleEvents.slice(1, 4),
      horizontalCards: visibleEvents.slice(4, 6),
    };
  }, [visibleEvents]);

  return (
    <section
      id="recent-events"
      aria-labelledby="recent-upcoming-events-heading"
      className="relative scroll-mt-24 py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header */}
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-primary uppercase">
              <Flame className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Upcoming Initiatives</span>
            </p>

            <h2
              id="recent-upcoming-events-heading"
              className="mt-4 font-heading text-3xl leading-[1.12] font-extrabold tracking-tight text-brand-deep sm:text-4xl lg:text-[40px] dark:text-emerald-50"
            >
              Recent <span className="text-primary">Upcoming Events</span>
            </h2>

            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
              Latest 6 community drives scheduled across Bangladesh. Pick a
              local cause and get involved today.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            <Link
              href="/upcoming-events"
              className="group inline-flex h-10.5 items-center gap-2 rounded-xl border border-brand-deep/15 bg-card px-4 text-sm font-semibold text-brand-deep shadow-2xs transition-all hover:border-primary/45 hover:bg-accent hover:text-primary dark:border-emerald-300/20 dark:text-emerald-100"
            >
              <span>View All Events</span>
              <ArrowRight
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>

        {/* Interactive Quick Cause Filter Strip */}
        {!isLoading && allUpcoming.length > 0 && (
          <div
            role="group"
            aria-label="Filter recent upcoming events by cause"
            className="mt-7 flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              onClick={() => setSelectedType("all")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
                selectedType === "all"
                  ? "border-brand-deep bg-brand-deep text-brand-deep-foreground shadow-xs"
                  : "border-border/80 bg-card text-foreground/80 hover:border-brand-deep/40 hover:text-brand-deep dark:hover:text-emerald-200",
              )}
            >
              <span>All Upcoming</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold",
                  selectedType === "all"
                    ? "bg-white/18 text-white"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {allUpcoming.length}
              </span>
            </button>

            {availableCategories.map(({ type, count }) => {
              const active = selectedType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedType(type)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
                    active
                      ? "border-brand-deep bg-brand-deep text-brand-deep-foreground shadow-xs"
                      : "border-border/80 bg-card text-foreground/80 hover:border-brand-deep/40 hover:text-brand-deep dark:hover:text-emerald-200",
                  )}
                >
                  <span>{type}</span>
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold",
                      active
                        ? "bg-white/18 text-white"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Loading Skeleton OR Adaptive Editorial Events Showcase OR Empty State */}
        {isLoading ? (
          <RecentUpcomingSkeleton />
        ) : visibleEvents.length === 0 ? (
          <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center shadow-2xs">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <CalendarSearch className="size-7" aria-hidden="true" />
            </span>

            <h3 className="mt-4 font-heading text-xl font-bold text-brand-deep dark:text-emerald-50">
              No upcoming events scheduled yet
            </h3>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              Be the first to spark local action in your neighborhood by
              hosting a cleanup, clothing distribution, or tree plantation.
            </p>

            <Button
              nativeButton={false}
              render={<Link href="/create-event" />}
              className="mt-6 h-11 gap-2 rounded-xl border border-white/10 bg-brand-deep px-6 text-sm font-semibold text-brand-deep-foreground shadow-sm hover:bg-brand-deep/90 dark:border-emerald-300/20"
            >
              <CalendarPlus className="size-4" aria-hidden="true" />
              <span>Create an Event</span>
            </Button>
          </div>
        ) : (
          <div className="mt-7 space-y-6">
            {/* Tier 1: Featured Soonest Event Spotlight */}
            {layout.featured && (
              <FeaturedUpcomingCard
                event={layout.featured}
                isJoined={joinedEventIds.has(layout.featured.id)}
              />
            )}

            {/* Tier 2: 3-Column Signature Card Trio */}
            {layout.gridCards.length > 0 && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {layout.gridCards.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            )}

            {/* Tier 3: 2-Column Horizontal Editorial Duo */}
            {layout.horizontalCards.length > 0 && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {layout.horizontalCards.map((event) => (
                  <HorizontalUpcomingCard
                    key={event.id}
                    event={event}
                    isJoined={joinedEventIds.has(event.id)}
                  />
                ))}
              </div>
            )}

            {/* Bottom Discovery Callout Strip */}
            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-primary/15 bg-[#eef7f3] px-5 py-4 sm:flex-row sm:items-center sm:px-6 dark:border-emerald-300/15 dark:bg-[#102620]">
              <div className="text-sm text-brand-deep/85 dark:text-emerald-100/80">
                Showing{" "}
                <span className="font-heading font-bold text-brand-deep dark:text-emerald-50">
                  {visibleEvents.length}
                </span>{" "}
                of{" "}
                <span className="font-heading font-bold text-brand-deep dark:text-emerald-50">
                  {allUpcoming.length}
                </span>{" "}
                active upcoming initiatives across Bangladesh.
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={<Link href="/create-event" />}
                  className="h-9.5 gap-1.5 rounded-xl border-brand-deep/20 bg-background/80 px-4 text-xs font-semibold text-brand-deep hover:border-primary/45 hover:bg-background hover:text-primary dark:border-emerald-300/20 dark:bg-card/70 dark:text-emerald-100"
                >
                  <CalendarPlus className="size-3.5" aria-hidden="true" />
                  <span>Host a Drive</span>
                </Button>

                <Button
                  nativeButton={false}
                  render={<Link href="/upcoming-events" />}
                  className="h-9.5 gap-1.5 rounded-xl border border-white/10 bg-brand-deep px-4 text-xs font-semibold text-brand-deep-foreground shadow-xs hover:bg-brand-deep/90 dark:border-emerald-300/20"
                >
                  <span>Explore All {allUpcoming.length} Events</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
