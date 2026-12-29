"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarPlus,
  CalendarSearch,
  Flame,
  RotateCcw,
} from "lucide-react";
import { EventCard } from "@/components/events/event-card";
import { EventCardSkeleton } from "@/components/events/upcoming-events-skeleton";
import { Button } from "@/components/ui/button";
import { EVENT_TYPES, type EventType } from "@/config/events";
import { useRecentUpcomingEvents } from "@/hooks/use-recent-upcoming-events";
import { cn } from "@/lib/utils";

const MAX_RECENT_EVENTS = 6;

function RecentUpcomingSkeleton() {
  return (
    <div
      aria-label="Loading recent upcoming events"
      className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: MAX_RECENT_EVENTS }).map((_, index) => (
        <EventCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function RecentUpcomingEvents() {
  const [selectedType, setSelectedType] = React.useState<"all" | EventType>(
    "all",
  );

  // Directly queries GET /events?upcoming=true&limit=6 (using MongoDB .limit(6))
  const { events, isLoading, isError, retry } = useRecentUpcomingEvents(
    MAX_RECENT_EVENTS,
    selectedType,
  );

  const isFiltered = selectedType !== "all";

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
              Latest 6 upcoming community drives ordered by date. Pick a local
              cause and get involved today.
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

        {/* Interactive Quick Cause Filter Strip (queries MongoDB .limit(6) per cause) */}
        <div
          role="group"
          aria-label="Filter recent upcoming events by cause"
          className="mt-7 flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            onClick={() => setSelectedType("all")}
            className={cn(
              "inline-flex cursor-pointer items-center rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
              selectedType === "all"
                ? "border-brand-deep bg-brand-deep text-brand-deep-foreground shadow-xs"
                : "border-border/80 bg-card text-foreground/80 hover:border-brand-deep/40 hover:text-brand-deep dark:hover:text-emerald-200",
            )}
          >
            All Upcoming
          </button>

          {EVENT_TYPES.map((type) => {
            const active = selectedType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedType(type)}
                className={cn(
                  "inline-flex cursor-pointer items-center rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
                  active
                    ? "border-brand-deep bg-brand-deep text-brand-deep-foreground shadow-xs"
                    : "border-border/80 bg-card text-foreground/80 hover:border-brand-deep/40 hover:text-brand-deep dark:hover:text-emerald-200",
                )}
              >
                {type}
              </button>
            );
          })}
        </div>

        {/* Loading Skeleton | Error State | Empty State | 3-Column (2-Column Tablet) Grid */}
        {isLoading ? (
          <RecentUpcomingSkeleton />
        ) : isError ? (
          <div className="mt-7 flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card px-6 py-14 text-center shadow-2xs">
            <span className="flex size-13 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
              <CalendarSearch className="size-6" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-heading text-lg font-bold text-brand-deep dark:text-emerald-50">
              Unable to load upcoming events right now
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
              Could not reach the GoodTogether server. Please check your
              connection and try again.
            </p>
            <Button
              type="button"
              onClick={retry}
              className="mt-5 h-10 cursor-pointer gap-2 rounded-xl bg-brand-deep px-5 text-sm font-semibold text-brand-deep-foreground hover:bg-brand-deep/90 dark:border dark:border-emerald-300/20"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              <span>Retry</span>
            </Button>
          </div>
        ) : events.length === 0 ? (
          <div className="mt-7 flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center shadow-2xs">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <CalendarSearch className="size-7" aria-hidden="true" />
            </span>

            <h3 className="mt-4 font-heading text-xl font-bold text-brand-deep dark:text-emerald-50">
              {isFiltered
                ? `No upcoming ${selectedType} drives scheduled yet`
                : "No upcoming events scheduled yet"}
            </h3>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              {isFiltered
                ? "Try switching back to all causes or organize a new community initiative in this category."
                : "Be the first to spark local action in your neighborhood by hosting a cleanup, clothing distribution, or tree plantation."}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {isFiltered && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelectedType("all")}
                  className="h-10.5 cursor-pointer gap-2 rounded-xl border-brand-deep/20 px-5 text-sm font-semibold text-brand-deep hover:bg-accent hover:text-primary dark:border-emerald-300/20 dark:text-emerald-100"
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                  <span>Show All Upcoming</span>
                </Button>
              )}

              <Button
                nativeButton={false}
                render={<Link href="/create-event" />}
                className="h-10.5 gap-2 rounded-xl border border-white/10 bg-brand-deep px-6 text-sm font-semibold text-brand-deep-foreground shadow-sm hover:bg-brand-deep/90 dark:border-emerald-300/20"
              >
                <CalendarPlus className="size-4" aria-hidden="true" />
                <span>Create an Event</span>
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-7 space-y-7">
            {/* Clean 3-Column Desktop / 2-Column Tablet Grid (up to 6 MongoDB-limited cards) */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>

            {/* Bottom Discovery Callout Strip */}
            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-primary/15 bg-[#eef7f3] px-5 py-4 sm:flex-row sm:items-center sm:px-6 dark:border-emerald-300/15 dark:bg-[#102620]">
              <p className="text-sm text-brand-deep/85 dark:text-emerald-100/80">
                Showing{" "}
                <span className="font-heading font-bold text-brand-deep dark:text-emerald-50">
                  {events.length}
                </span>{" "}
                upcoming{" "}
                {isFiltered ? `${selectedType.toLowerCase()} ` : ""}
                {events.length === 1 ? "initiative" : "initiatives"} sorted by
                soonest date.
              </p>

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
                  <span>Explore All Events</span>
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
