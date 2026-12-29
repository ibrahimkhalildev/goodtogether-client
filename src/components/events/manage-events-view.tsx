"use client";

import * as React from "react";
import Link from "next/link";
import { isBefore, startOfDay } from "date-fns";
import {
  CalendarCheck2,
  CalendarPlus,
  FolderKanban,
  PlusCircle,
  RotateCcw,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { DeleteEventDialog } from "@/components/events/delete-event-dialog";
import { EditEventDialog } from "@/components/events/edit-event-dialog";
import { ManageEventCard } from "@/components/events/manage-event-card";
import { ManageEventsSkeleton } from "@/components/events/manage-events-skeleton";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMyEvents } from "@/hooks/use-my-events";
import { cn } from "@/lib/utils";
import type { CommunityEvent } from "@/types/event";

type StatusFilter = "all" | "upcoming" | "past";

function ManageEventsDashboard() {
  const { user } = useAuth();
  const { events, isLoading } = useMyEvents(user?.email);

  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("all");
  const [editingEvent, setEditingEvent] = React.useState<CommunityEvent | null>(
    null,
  );
  const [deletingEvent, setDeletingEvent] =
    React.useState<CommunityEvent | null>(null);

  React.useLayoutEffect(() => {
    return () => {
      setEditingEvent(null);
      setDeletingEvent(null);
    };
  }, []);

  const todayStart = React.useMemo(() => startOfDay(new Date()), []);

  const stats = React.useMemo(() => {
    let upcoming = 0;
    let totalVolunteers = 0;

    for (const item of events) {
      totalVolunteers += item.participantsCount;
      if (!isBefore(startOfDay(new Date(item.eventDate)), todayStart)) {
        upcoming += 1;
      }
    }

    return {
      total: events.length,
      upcoming,
      past: events.length - upcoming,
      totalVolunteers,
    };
  }, [events, todayStart]);

  const filteredEvents = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return events.filter((item) => {
      const isPast = isBefore(startOfDay(new Date(item.eventDate)), todayStart);
      if (statusFilter === "upcoming" && isPast) return false;
      if (statusFilter === "past" && !isPast) return false;

      if (query) {
        const haystack =
          `${item.title} ${item.location} ${item.eventType} ${item.description}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });
  }, [events, searchQuery, statusFilter, todayStart]);

  if (!user || isLoading) {
    return <ManageEventsSkeleton />;
  }

  const hasFilters = searchQuery.trim().length > 0 || statusFilter !== "all";

  return (
    <div className="w-full bg-[#f4f9f6] pb-16 dark:bg-background">
      {/* Signature Deep Forest-Teal Organizer Dashboard Header */}
      <div className="relative overflow-hidden bg-brand-deep pt-10 pb-24 text-brand-deep-foreground sm:pt-12 sm:pb-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-20 size-96 rounded-full bg-emerald-400/14 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-1/4 size-80 rounded-full bg-primary/20 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-1 text-xs font-semibold tracking-wide text-emerald-200 backdrop-blur-xs">
                <FolderKanban
                  className="size-3.5 text-emerald-300"
                  aria-hidden="true"
                />
                <span>Organizer Dashboard</span>
              </p>

              <h1 className="mt-4 font-heading text-3xl leading-[1.12] font-extrabold tracking-tight text-white sm:text-[42px]">
                Manage My <span className="text-emerald-300">Events</span>
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-emerald-50/80 sm:text-[15.5px]">
                View, edit, and manage the social development drives you have
                published. Only you have permission to update or delete your
                created initiatives.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
              <Button
                nativeButton={false}
                render={<Link href="/create-event" />}
                className="h-11 gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90"
              >
                <PlusCircle className="size-4" aria-hidden="true" />
                <span>Create New Event</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Overlapping Insights & Search Toolbar */}
      <div className="relative z-20 mx-auto -mt-14 max-w-7xl px-4 sm:-mt-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-border/80 bg-card/98 p-4 shadow-[0_24px_55px_-16px_rgba(10,61,49,0.16)] backdrop-blur-md sm:p-5 dark:shadow-[0_24px_55px_-16px_rgba(0,0,0,0.5)]">
          <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
            {/* Compact Organizer Stats */}
            <div className="grid grid-cols-3 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
              <div className="flex items-center gap-2.5 rounded-2xl border border-border/75 bg-muted/40 px-3.5 py-2.5">
                <span className="hidden size-9 shrink-0 items-center justify-center rounded-xl bg-brand-deep text-emerald-200 sm:flex">
                  <FolderKanban className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-heading text-lg leading-none font-extrabold text-brand-deep dark:text-emerald-50">
                    {stats.total}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-muted-foreground">
                    Published
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-2xl border border-border/75 bg-muted/40 px-3.5 py-2.5">
                <span className="hidden size-9 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary sm:flex">
                  <CalendarCheck2 className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-heading text-lg leading-none font-extrabold text-brand-deep dark:text-emerald-50">
                    {stats.upcoming}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-muted-foreground">
                    Upcoming
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-2xl border border-border/75 bg-muted/40 px-3.5 py-2.5">
                <span className="hidden size-9 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary sm:flex">
                  <Users className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-heading text-lg leading-none font-extrabold text-brand-deep dark:text-emerald-50">
                    {stats.totalVolunteers}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-muted-foreground">
                    Volunteers
                  </p>
                </div>
              </div>
            </div>

            {/* Search + Status Pills */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1 sm:w-64 lg:w-72">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  type="search"
                  aria-label="Search your created events"
                  placeholder="Search your events..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-10.5 rounded-xl border-input bg-background pr-9 pl-10 text-sm shadow-2xs focus-visible:border-brand-deep focus-visible:ring-brand-deep/20 dark:bg-input/25"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div
                role="group"
                aria-label="Filter events by schedule status"
                className="inline-flex items-center rounded-xl border border-border/80 bg-muted/45 p-1"
              >
                {(
                  [
                    { value: "all", label: "All" },
                    { value: "upcoming", label: "Upcoming" },
                    { value: "past", label: "Past" },
                  ] as const
                ).map((tab) => {
                  const active = statusFilter === tab.value;
                  return (
                    <button
                      key={tab.value}
                      type="button"
                      onClick={() => setStatusFilter(tab.value)}
                      className={cn(
                        "cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
                        active
                          ? "bg-brand-deep text-brand-deep-foreground shadow-2xs"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Ownership Notice Strip */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck
                className="size-3.5 shrink-0 text-primary"
                aria-hidden="true"
              />
              Showing only initiatives created by{" "}
              <span className="font-semibold text-foreground">
                {user.email}
              </span>
            </span>

            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("all");
                }}
                className="inline-flex cursor-pointer items-center gap-1 font-semibold text-primary hover:underline"
              >
                <RotateCcw className="size-3" aria-hidden="true" />
                Reset filters
              </button>
            )}
          </div>
        </div>

        {/* Events Grid or Contextual Empty State */}
        {events.length === 0 ? (
          <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center shadow-2xs">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <CalendarPlus className="size-7" aria-hidden="true" />
            </span>

            <h2 className="mt-4 font-heading text-xl font-bold text-brand-deep dark:text-emerald-50">
              You haven&apos;t created any events yet
            </h2>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              Launch your first community drive—such as a winter clothes
              distribution, tree plantation, or neighborhood cleanup—and manage
              it right here.
            </p>

            <Button
              nativeButton={false}
              render={<Link href="/create-event" />}
              className="mt-6 h-11 gap-2 rounded-xl border border-white/10 bg-brand-deep px-6 text-sm font-semibold text-brand-deep-foreground shadow-sm hover:bg-brand-deep/90 dark:border-emerald-300/20"
            >
              <PlusCircle className="size-4" aria-hidden="true" />
              <span>Create Your First Event</span>
            </Button>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card px-6 py-14 text-center shadow-2xs">
            <h2 className="font-heading text-lg font-bold text-brand-deep dark:text-emerald-50">
              No matching events in your dashboard
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
              Try a different keyword or switch the status tab back to All.
            </p>
            <Button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("all");
              }}
              className="mt-5 h-10 cursor-pointer gap-2 rounded-xl bg-brand-deep px-5 text-sm font-semibold text-brand-deep-foreground hover:bg-brand-deep/90 dark:border dark:border-emerald-300/20"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Show All My Events
            </Button>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => (
              <ManageEventCard
                key={event.id}
                event={event}
                onEdit={setEditingEvent}
                onDelete={setDeletingEvent}
              />
            ))}
          </div>
        )}
      </div>

      {/* Validated Edit Event Dialog */}
      <EditEventDialog
        event={editingEvent}
        requesterEmail={user.email}
        onOpenChange={(open) => {
          if (!open) setEditingEvent(null);
        }}
      />

      {/* Safe Delete Confirmation AlertDialog */}
      <DeleteEventDialog
        event={deletingEvent}
        requesterEmail={user.email}
        onOpenChange={(open) => {
          if (!open) setDeletingEvent(null);
        }}
      />
    </div>
  );
}

export function ManageEventsView() {
  return (
    <ProtectedRoute
      fallback={<ManageEventsSkeleton />}
      redirectMessage="Please sign in to manage your created events."
    >
      <ManageEventsDashboard />
    </ProtectedRoute>
  );
}
