"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  addDays,
  addMonths,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isValid,
  parseISO,
  startOfDay,
} from "date-fns";
import {
  ArrowUpDown,
  CalendarDays,
  CalendarPlus,
  CalendarSearch,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { EventCard } from "@/components/events/event-card";
import { UpcomingEventsSkeleton } from "@/components/events/upcoming-events-skeleton";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { EVENT_TYPES, type EventType } from "@/config/events";
import { useUpcomingEvents } from "@/hooks/use-upcoming-events";
import { cn } from "@/lib/utils";

type SortOption = "date-asc" | "date-desc" | "popular" | "title-asc";
type TimeframeFilter = "any" | "this-week" | "this-month" | "next-quarter";
type DateMatchMode = "exact" | "from";

const SORT_OPTIONS: readonly { value: SortOption; label: string }[] = [
  { value: "date-asc", label: "Date: Soonest First" },
  { value: "date-desc", label: "Date: Latest First" },
  { value: "popular", label: "Most Volunteers" },
  { value: "title-asc", label: "Title: A to Z" },
];

const QUICK_TIMEFRAMES: readonly { value: TimeframeFilter; label: string }[] = [
  { value: "any", label: "Any Date" },
  { value: "this-week", label: "This Week" },
  { value: "this-month", label: "This Month" },
  { value: "next-quarter", label: "Next 3 Months" },
];

function parseInitialType(raw: string | null): "all" | EventType {
  if (!raw) return "all";
  return (EVENT_TYPES as readonly string[]).includes(raw)
    ? (raw as EventType)
    : "all";
}

function parseInitialTimeframe(raw: string | null): TimeframeFilter {
  if (raw === "this-week" || raw === "this-month" || raw === "next-quarter") {
    return raw;
  }
  return "any";
}

function parseInitialDate(raw: string | null): Date | undefined {
  if (!raw) return undefined;
  const parsed = parseISO(raw);
  return isValid(parsed) ? parsed : undefined;
}

export function UpcomingEventsView() {
  const searchParams = useSearchParams();
  return <UpcomingEventsContent key={searchParams.toString()} />;
}

function UpcomingEventsContent() {
  const searchParams = useSearchParams();
  const { events, isLoading } = useUpcomingEvents();

  const initialQuery =
    searchParams.get("q") ?? searchParams.get("location") ?? "";
  const initialType = parseInitialType(searchParams.get("type"));
  const initialTimeframe = parseInitialTimeframe(searchParams.get("when"));
  const initialDate = parseInitialDate(searchParams.get("date"));

  const [searchQuery, setSearchQuery] = React.useState(initialQuery);
  const [selectedType, setSelectedType] = React.useState<"all" | EventType>(
    initialType,
  );
  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(
    initialDate,
  );
  const [dateMatchMode, setDateMatchMode] =
    React.useState<DateMatchMode>("exact");
  const [timeframe, setTimeframe] = React.useState<TimeframeFilter>(
    initialDate ? "any" : initialTimeframe,
  );
  const [sortBy, setSortBy] = React.useState<SortOption>("date-asc");
  const [datePopoverOpen, setDatePopoverOpen] = React.useState(false);

  const todayStart = React.useMemo(() => startOfDay(new Date()), []);

  // Dates that currently have upcoming events (highlighted subtly inside Calendar)
  const activeEventDates = React.useMemo(
    () => events.map((item) => startOfDay(new Date(item.eventDate))),
    [events],
  );

  // Category counts across all upcoming events
  const categoryCounts = React.useMemo(() => {
    const counts: Record<string, number> = { all: events.length };
    for (const type of EVENT_TYPES) counts[type] = 0;
    for (const item of events) {
      counts[item.eventType] = (counts[item.eventType] ?? 0) + 1;
    }
    return counts;
  }, [events]);

  // Apply search, type, date/timeframe, and sorting
  const filteredEvents = React.useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const matched = events.filter((item) => {
      // 1. Category filter
      if (selectedType !== "all" && item.eventType !== selectedType) {
        return false;
      }

      // 2. Keyword search (title, location, description, organizer, type)
      if (normalizedQuery) {
        const haystack =
          `${item.title} ${item.location} ${item.description} ${item.creatorName} ${item.eventType}`.toLowerCase();
        if (!haystack.includes(normalizedQuery)) {
          return false;
        }
      }

      const itemDate = startOfDay(new Date(item.eventDate));

      // 3. Specific Calendar date search
      if (selectedDate) {
        const targetDay = startOfDay(selectedDate);
        if (dateMatchMode === "exact") {
          if (!isSameDay(itemDate, targetDay)) return false;
        } else if (isBefore(itemDate, targetDay)) {
          return false;
        }
      } else if (timeframe !== "any") {
        // 4. Quick timeframe search
        const upperBound =
          timeframe === "this-week"
            ? addDays(todayStart, 7)
            : timeframe === "this-month"
              ? addDays(todayStart, 30)
              : addMonths(todayStart, 3);
        if (isAfter(itemDate, upperBound)) {
          return false;
        }
      }

      return true;
    });

    // 5. Sort
    return [...matched].sort((a, b) => {
      switch (sortBy) {
        case "date-asc":
          return (
            new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime()
          );
        case "date-desc":
          return (
            new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime()
          );
        case "popular":
          return b.participantsCount - a.participantsCount;
        case "title-asc":
          return a.title.localeCompare(b.title);
      }
    });
  }, [
    events,
    searchQuery,
    selectedType,
    selectedDate,
    dateMatchMode,
    timeframe,
    sortBy,
    todayStart,
  ]);

  if (isLoading) {
    return <UpcomingEventsSkeleton />;
  }

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedType !== "all" ||
    Boolean(selectedDate) ||
    timeframe !== "any" ||
    sortBy !== "date-asc";

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedType("all");
    setSelectedDate(undefined);
    setDateMatchMode("exact");
    setTimeframe("any");
    setSortBy("date-asc");
  };

  const selectedSortLabel =
    SORT_OPTIONS.find((item) => item.value === sortBy)?.label ??
    "Date: Soonest First";

  const dateFilterLabel = selectedDate
    ? `${dateMatchMode === "from" ? "From " : ""}${format(selectedDate, "dd MMM yyyy")}`
    : timeframe !== "any"
      ? (QUICK_TIMEFRAMES.find((item) => item.value === timeframe)?.label ??
        "Search by date")
      : "Search by date";

  return (
    <div className="w-full bg-[#f4f9f6] pb-16 dark:bg-background">
      {/* Signature Deep Forest-Teal Discovery Header Banner */}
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
                <Sparkles className="size-3.5 text-emerald-300" aria-hidden="true" />
                <span>{events.length} Active Upcoming Community Drives</span>
              </p>

              <h1 className="mt-4 font-heading text-3xl leading-[1.12] font-extrabold tracking-tight text-white sm:text-[42px]">
                Upcoming{" "}
                <span className="text-emerald-300">Social Service</span> Events
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-emerald-50/80 sm:text-[15.5px]">
                Explore verified future-dated drives across Bangladesh. Search
                by neighborhood, filter by date or cause, and join hands with
                neighbors making a real difference.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
              <Button
                nativeButton={false}
                render={<Link href="/create-event" />}
                className="h-11 gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90"
              >
                <CalendarPlus className="size-4" aria-hidden="true" />
                <span>Create an Event</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Overlapping Search, Date Search, Sort & Category Command Dock */}
      <div className="relative z-20 mx-auto -mt-14 max-w-7xl px-4 sm:-mt-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-border/80 bg-card/98 p-4 shadow-[0_24px_55px_-16px_rgba(10,61,49,0.16)] backdrop-blur-md sm:p-5 dark:shadow-[0_24px_55px_-16px_rgba(0,0,0,0.5)]">
          {/* Primary Controls Row: Search + Date Search + Sort */}
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
            {/* 1. Keyword Search */}
            <div className="relative lg:col-span-5">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                aria-label="Search upcoming events"
                placeholder="Search by event title, area, or organizer..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-11 rounded-xl border-input bg-background pr-9 pl-10 text-sm shadow-2xs transition-colors focus-visible:border-brand-deep focus-visible:ring-brand-deep/20 dark:bg-input/25 dark:focus-visible:border-primary"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search query"
                  className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* 2. Date Search Popover (Calendar + Quick Ranges) */}
            <div className="relative lg:col-span-4">
              <Popover open={datePopoverOpen} onOpenChange={setDatePopoverOpen}>
                <PopoverTrigger
                  render={
                    <Button
                      type="button"
                      variant="outline"
                      aria-label="Filter upcoming events by date"
                      className={cn(
                        "h-11 w-full cursor-pointer justify-between rounded-xl border-input bg-background px-3.5 text-sm font-medium shadow-2xs transition-colors hover:border-brand-deep/40 hover:bg-background dark:bg-input/25",
                        !selectedDate &&
                          timeframe === "any" &&
                          "font-normal text-muted-foreground",
                        (selectedDate || timeframe !== "any") &&
                          "border-brand-deep/45 bg-accent/45 text-brand-deep dark:border-primary/45 dark:text-emerald-200",
                      )}
                    />
                  }
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <CalendarDays
                      className="size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span className="truncate">{dateFilterLabel}</span>
                  </span>
                  <span className="text-[11px] font-semibold text-primary">
                    Date
                  </span>
                </PopoverTrigger>

                <PopoverContent
                  align="start"
                  sideOffset={8}
                  className="w-auto rounded-2xl p-3 shadow-xl"
                >
                  <div className="space-y-3">
                    {/* Quick Timeframe Presets */}
                    <div>
                      <p className="mb-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        Quick Timeframe
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {QUICK_TIMEFRAMES.map((item) => {
                          const isActive =
                            !selectedDate && timeframe === item.value;
                          return (
                            <button
                              key={item.value}
                              type="button"
                              onClick={() => {
                                setSelectedDate(undefined);
                                setTimeframe(item.value);
                                setDatePopoverOpen(false);
                              }}
                              className={cn(
                                "cursor-pointer rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                                isActive
                                  ? "border-brand-deep bg-brand-deep text-brand-deep-foreground"
                                  : "border-border bg-muted/40 text-foreground/80 hover:border-primary/40 hover:text-primary",
                              )}
                            >
                              {item.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="h-px bg-border/80" />

                    {/* Exact vs On-or-after Date Match Toggle */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        Pick a Calendar Date
                      </span>
                      <div className="inline-flex rounded-lg border border-border bg-muted/50 p-0.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => setDateMatchMode("exact")}
                          className={cn(
                            "cursor-pointer rounded-md px-2 py-0.5 font-semibold transition-colors",
                            dateMatchMode === "exact"
                              ? "bg-brand-deep text-brand-deep-foreground"
                              : "text-muted-foreground hover:text-foreground",
                          )}
                        >
                          Exact Day
                        </button>
                        <button
                          type="button"
                          onClick={() => setDateMatchMode("from")}
                          className={cn(
                            "cursor-pointer rounded-md px-2 py-0.5 font-semibold transition-colors",
                            dateMatchMode === "from"
                              ? "bg-brand-deep text-brand-deep-foreground"
                              : "text-muted-foreground hover:text-foreground",
                          )}
                        >
                          On or After
                        </button>
                      </div>
                    </div>

                    {/* Calendar with highlighted event dates */}
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      defaultMonth={selectedDate ?? todayStart}
                      startMonth={todayStart}
                      disabled={{ before: todayStart }}
                      modifiers={{ hasEvent: activeEventDates }}
                      modifiersClassNames={{
                        hasEvent:
                          "font-bold text-primary ring-1 ring-primary/35 rounded-md",
                      }}
                      onSelect={(date) => {
                        setSelectedDate(date);
                        if (date) {
                          setTimeframe("any");
                          setDatePopoverOpen(false);
                        }
                      }}
                    />

                    <div className="flex items-center justify-between border-t border-border/80 pt-2 text-[11px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="size-2.5 rounded-sm ring-1 ring-primary/60" />
                        Highlighted days have events
                      </span>
                      {(selectedDate || timeframe !== "any") && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedDate(undefined);
                            setTimeframe("any");
                          }}
                          className="cursor-pointer font-semibold text-primary hover:underline"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            {/* 3. Sorting Dropdown */}
            <div className="lg:col-span-3">
              <Select
                value={sortBy}
                onValueChange={(value) => {
                  if (value) setSortBy(value as SortOption);
                }}
              >
                <SelectTrigger
                  aria-label="Sort upcoming events"
                  className="h-11 w-full cursor-pointer rounded-xl border-input bg-background px-3.5 text-sm font-medium text-foreground shadow-2xs transition-colors hover:border-brand-deep/40 dark:bg-input/25"
                >
                  <span className="flex items-center gap-2 truncate">
                    <ArrowUpDown
                      className="size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span className="truncate">{selectedSortLabel}</span>
                  </span>
                </SelectTrigger>
                <SelectContent align="end" sideOffset={6}>
                  {SORT_OPTIONS.map((option) => (
                    <SelectItem
                      key={option.value}
                      value={option.value}
                      className="cursor-pointer"
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Secondary Row: Interactive Event Type Chips with Counts */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
            <div
              role="group"
              aria-label="Filter by event category"
              className="flex flex-wrap items-center gap-2"
            >
              <button
                type="button"
                onClick={() => setSelectedType("all")}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
                  selectedType === "all"
                    ? "border-brand-deep bg-brand-deep text-brand-deep-foreground shadow-xs"
                    : "border-border/80 bg-muted/40 text-foreground/80 hover:border-brand-deep/40 hover:text-brand-deep dark:hover:text-emerald-200",
                )}
              >
                <span>All Events</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold",
                    selectedType === "all"
                      ? "bg-white/18 text-white"
                      : "bg-background text-muted-foreground",
                  )}
                >
                  {categoryCounts.all ?? 0}
                </span>
              </button>

              {EVENT_TYPES.map((type) => {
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
                        : "border-border/80 bg-muted/40 text-foreground/80 hover:border-brand-deep/40 hover:text-brand-deep dark:hover:text-emerald-200",
                    )}
                  >
                    <span>{type}</span>
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold",
                        active
                          ? "bg-white/18 text-white"
                          : "bg-background text-muted-foreground",
                      )}
                    >
                      {categoryCounts[type] ?? 0}
                    </span>
                  </button>
                );
              })}
            </div>

            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleResetFilters}
                className="h-8 cursor-pointer gap-1.5 rounded-full px-3 text-xs font-semibold text-primary hover:bg-accent hover:text-brand-deep dark:hover:text-emerald-200"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Reset Filters
              </Button>
            )}
          </div>
        </div>

        {/* Results Meta Summary Bar */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            Showing{" "}
            <span className="font-semibold text-brand-deep dark:text-emerald-100">
              {filteredEvents.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-foreground">
              {events.length}
            </span>{" "}
            upcoming events
          </p>

          {(selectedDate || timeframe !== "any" || searchQuery.trim()) && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {searchQuery.trim() && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-accent/70 px-3 py-1 font-medium text-brand-deep dark:text-emerald-100">
                  Query: &ldquo;{searchQuery.trim()}&rdquo;
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Remove search filter"
                    className="cursor-pointer hover:text-destructive"
                  >
                    <X className="size-3" />
                  </button>
                </span>
              )}

              {selectedDate && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-accent/70 px-3 py-1 font-medium text-brand-deep dark:text-emerald-100">
                  {dateMatchMode === "from" ? "From " : "Date: "}
                  {format(selectedDate, "dd MMM yyyy")}
                  <button
                    type="button"
                    onClick={() => setSelectedDate(undefined)}
                    aria-label="Remove date filter"
                    className="cursor-pointer hover:text-destructive"
                  >
                    <X className="size-3" />
                  </button>
                </span>
              )}

              {!selectedDate && timeframe !== "any" && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-accent/70 px-3 py-1 font-medium text-brand-deep dark:text-emerald-100">
                  {dateFilterLabel}
                  <button
                    type="button"
                    onClick={() => setTimeframe("any")}
                    aria-label="Remove timeframe filter"
                    className="cursor-pointer hover:text-destructive"
                  >
                    <X className="size-3" />
                  </button>
                </span>
              )}
            </div>
          )}
        </div>

        {/* 3-Column Equal-Height Upcoming Events Grid OR Graceful Empty State */}
        {filteredEvents.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div className="mt-6 flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center shadow-2xs">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <CalendarSearch className="size-7" aria-hidden="true" />
            </span>

            <h2 className="mt-4 font-heading text-xl font-bold text-brand-deep dark:text-emerald-50">
              No matching upcoming events found
            </h2>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              Try adjusting your search keywords, switching the date picker to{" "}
              <span className="font-semibold text-foreground">On or After</span>
              , or clearing your active category filters.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button
                type="button"
                onClick={handleResetFilters}
                className="h-10 cursor-pointer gap-2 rounded-xl bg-brand-deep px-5 text-sm font-semibold text-brand-deep-foreground hover:bg-brand-deep/90 dark:border dark:border-emerald-300/20"
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                Clear All Filters
              </Button>

              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/create-event" />}
                className="h-10 gap-2 rounded-xl border-primary/25 px-5 text-sm font-semibold text-brand-deep hover:bg-accent hover:text-primary dark:text-emerald-100"
              >
                <CalendarPlus className="size-4" aria-hidden="true" />
                Host an Event
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
