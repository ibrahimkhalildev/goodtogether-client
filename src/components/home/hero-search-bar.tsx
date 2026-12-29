"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { addDays, addMonths, isAfter, startOfDay } from "date-fns";
import {
  ArrowRight,
  ArrowUpRight,
  HandHeart,
  Heart,
  RotateCcw,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import {
  EVENT_LOCATIONS,
  EVENT_TIMEFRAMES,
  EVENT_TYPES,
  JOIN_PARTICIPATION_ROLES,
  type EventType,
} from "@/config/events";
import { useEventSlugMap } from "@/hooks/use-event-details";
import { useUpcomingEvents } from "@/hooks/use-upcoming-events";
import { getEventHref } from "@/lib/events/slug";
import { cn } from "@/lib/utils";
import type { JoinParticipationRole } from "@/types/event";

type HeroTabId = "discover" | "volunteer" | "organize";

const HERO_TABS: readonly {
  id: HeroTabId;
  label: string;
  icon: typeof Heart;
}[] = [
  { id: "discover", label: "Find a Drive", icon: Heart },
  { id: "volunteer", label: "Volunteer by Role", icon: Users },
  { id: "organize", label: "Host an Event", icon: HandHeart },
];

export function HeroSearchBar() {
  const router = useRouter();
  const { events: upcomingEvents, isLoading } = useUpcomingEvents();
  const slugMap = useEventSlugMap();

  const [activeTab, setActiveTab] = React.useState<HeroTabId>("discover");

  // Tab 1: Discover filters
  const [discoverType, setDiscoverType] = React.useState<string>("all");
  const [discoverLocation, setDiscoverLocation] = React.useState<string>("all");
  const [discoverTimeframe, setDiscoverTimeframe] =
    React.useState<string>("any");

  // Tab 2: Volunteer filters
  const [volunteerType, setVolunteerType] = React.useState<string>("all");
  const [volunteerRole, setVolunteerRole] =
    React.useState<JoinParticipationRole>("Volunteer");
  const [volunteerKeyword, setVolunteerKeyword] = React.useState<string>("");

  // Tab 3: Quick Host prefill
  const [hostType, setHostType] = React.useState<EventType>("Donation");
  const [hostLocation, setHostLocation] = React.useState<string>(
    EVENT_LOCATIONS[0],
  );
  const [hostTitle, setHostTitle] = React.useState<string>("");

  // Live cause counts from MongoDB upcoming drives
  const causeCounts = React.useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of upcomingEvents) {
      counts.set(item.eventType, (counts.get(item.eventType) ?? 0) + 1);
    }
    return counts;
  }, [upcomingEvents]);

  // Merge real MongoDB event locations with curated Dhaka/BD areas (deduplicated)
  const availableLocations = React.useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];

    for (const item of upcomingEvents) {
      const trimmed = item.location.trim();
      const key = trimmed.toLowerCase();
      if (trimmed && !seen.has(key)) {
        seen.add(key);
        list.push(trimmed);
      }
    }

    for (const fallback of EVENT_LOCATIONS) {
      const key = fallback.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push(fallback);
      }
    }

    return list;
  }, [upcomingEvents]);

  // Real-time matching drives for Discover & Volunteer tabs
  const matchedEvents = React.useMemo(() => {
    if (activeTab === "organize" || upcomingEvents.length === 0) {
      return upcomingEvents;
    }

    if (activeTab === "discover") {
      const upperBound =
        discoverTimeframe === "any"
          ? null
          : discoverTimeframe === "this-week"
            ? addDays(startOfDay(new Date()), 7)
            : discoverTimeframe === "this-month"
              ? addDays(startOfDay(new Date()), 30)
              : addMonths(startOfDay(new Date()), 3);

      return upcomingEvents.filter((item) => {
        if (discoverType !== "all" && item.eventType !== discoverType) {
          return false;
        }

        if (discoverLocation !== "all") {
          const targetLoc = discoverLocation.trim().toLowerCase();
          if (!item.location.toLowerCase().includes(targetLoc)) {
            return false;
          }
        }

        if (upperBound) {
          const itemDate = startOfDay(new Date(item.eventDate));
          if (isAfter(itemDate, upperBound)) {
            return false;
          }
        }

        return true;
      });
    }

    // Volunteer tab filtering
    const normalizedQuery = volunteerKeyword.trim().toLowerCase();
    return upcomingEvents.filter((item) => {
      if (volunteerType !== "all" && item.eventType !== volunteerType) {
        return false;
      }

      if (normalizedQuery) {
        const haystack =
          `${item.title} ${item.location} ${item.description} ${item.creatorName} ${item.eventType}`.toLowerCase();
        if (!haystack.includes(normalizedQuery)) {
          return false;
        }
      }

      return true;
    });
  }, [
    activeTab,
    upcomingEvents,
    discoverType,
    discoverLocation,
    discoverTimeframe,
    volunteerType,
    volunteerKeyword,
  ]);

  const hasActiveFilter =
    activeTab === "discover"
      ? discoverType !== "all" ||
        discoverLocation !== "all" ||
        discoverTimeframe !== "any"
      : activeTab === "volunteer"
        ? volunteerType !== "all" || volunteerKeyword.trim().length > 0
        : false;

  const handleResetFilters = () => {
    if (activeTab === "discover") {
      setDiscoverType("all");
      setDiscoverLocation("all");
      setDiscoverTimeframe("any");
    } else if (activeTab === "volunteer") {
      setVolunteerType("all");
      setVolunteerKeyword("");
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (activeTab === "organize") {
      const params = new URLSearchParams();
      params.set("type", hostType);
      if (hostLocation) params.set("location", hostLocation);
      if (hostTitle.trim()) params.set("title", hostTitle.trim());
      router.push(`/create-event?${params.toString()}`);
      return;
    }

    if (activeTab === "volunteer") {
      const params = new URLSearchParams();
      if (volunteerType !== "all") params.set("type", volunteerType);
      if (volunteerKeyword.trim()) params.set("q", volunteerKeyword.trim());
      const query = params.toString();
      router.push(query ? `/upcoming-events?${query}` : "/upcoming-events");
      return;
    }

    const params = new URLSearchParams();
    if (discoverType !== "all") params.set("type", discoverType);
    if (discoverLocation !== "all") params.set("location", discoverLocation);
    if (discoverTimeframe !== "any") params.set("when", discoverTimeframe);
    const query = params.toString();
    router.push(query ? `/upcoming-events?${query}` : "/upcoming-events");
  };

  const selectedTimeframeLabel =
    EVENT_TIMEFRAMES.find((item) => item.value === discoverTimeframe)?.label ??
    "Any upcoming date";
  const selectedVolunteerRoleLabel =
    JOIN_PARTICIPATION_ROLES.find((item) => item.value === volunteerRole)
      ?.label ?? "On-site Volunteer";

  const previewEvents = matchedEvents.slice(0, 2);

  return (
    <div className="relative z-20 mx-auto -mt-14 max-w-5xl px-4 sm:-mt-16 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-2xl border border-border/80 bg-card/98 shadow-[0_24px_60px_-16px_rgba(10,61,49,0.22)] backdrop-blur-md dark:shadow-[0_24px_60px_-16px_rgba(0,0,0,0.6)]">
        {/* Top 3-Column Mode Tabs (matching reference tabbed bar) */}
        <div
          role="tablist"
          aria-label="Community action modes"
          className="grid grid-cols-3 border-b border-border/75 bg-muted/25"
        >
          {HERO_TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(id)}
                className={cn(
                  "relative flex cursor-pointer items-center justify-center gap-2 px-3 py-3.5 text-xs font-semibold transition-colors outline-none focus-visible:bg-accent/60 sm:px-5 sm:py-4 sm:text-[13.5px]",
                  active
                    ? "bg-card text-primary"
                    : "text-muted-foreground hover:bg-card/60 hover:text-foreground",
                )}
              >
                <Icon
                  className={cn(
                    "size-4 shrink-0 transition-colors",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                  aria-hidden="true"
                />
                <span className="truncate">{label}</span>

                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-4 bottom-0 h-[2.5px] rounded-full bg-primary sm:inset-x-8"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Form Fields & Primary Action CTA */}
        <form
          onSubmit={handleSubmit}
          aria-label="Filter upcoming events or launch a drive"
          className="p-4 sm:p-6"
        >
          {activeTab === "discover" && (
            <div className="grid grid-cols-1 items-end gap-3.5 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]">
              {/* 1. Cause */}
              <div className="space-y-1.5">
                <label
                  htmlFor="hero-filter-cause"
                  className="block text-xs font-semibold text-foreground/85"
                >
                  Choose a cause
                </label>
                <Select
                  value={discoverType}
                  onValueChange={(value) => {
                    if (value) setDiscoverType(value);
                  }}
                >
                  <SelectTrigger
                    id="hero-filter-cause"
                    aria-label="Choose a cause"
                    className="h-11 w-full cursor-pointer rounded-xl border-input bg-background px-3.5 text-[13.5px] font-medium text-foreground shadow-2xs transition-colors hover:border-primary/45 focus-visible:border-primary dark:bg-input/25"
                  >
                    <span className="truncate">
                      {discoverType === "all" ? "All causes" : discoverType}
                    </span>
                  </SelectTrigger>
                  <SelectContent align="start" sideOffset={6}>
                    <SelectItem value="all" className="cursor-pointer">
                      All causes
                      {!isLoading ? ` (${upcomingEvents.length})` : ""}
                    </SelectItem>
                    {EVENT_TYPES.map((type) => {
                      const count = causeCounts.get(type) ?? 0;
                      return (
                        <SelectItem
                          key={type}
                          value={type}
                          className="cursor-pointer"
                        >
                          {type}
                          {!isLoading && count > 0 ? ` (${count})` : ""}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              {/* 2. Location / Area */}
              <div className="space-y-1.5">
                <label
                  htmlFor="hero-filter-location"
                  className="block text-xs font-semibold text-foreground/85"
                >
                  Location / Area
                </label>
                <Select
                  value={discoverLocation}
                  onValueChange={(value) => {
                    if (value) setDiscoverLocation(value);
                  }}
                >
                  <SelectTrigger
                    id="hero-filter-location"
                    aria-label="Choose location"
                    className="h-11 w-full cursor-pointer rounded-xl border-input bg-background px-3.5 text-[13.5px] font-medium text-foreground shadow-2xs transition-colors hover:border-primary/45 focus-visible:border-primary dark:bg-input/25"
                  >
                    <span className="truncate">
                      {discoverLocation === "all"
                        ? "All neighborhoods"
                        : discoverLocation}
                    </span>
                  </SelectTrigger>
                  <SelectContent align="start" sideOffset={6}>
                    <SelectItem value="all" className="cursor-pointer">
                      All neighborhoods
                    </SelectItem>
                    {availableLocations.map((area) => (
                      <SelectItem
                        key={area}
                        value={area}
                        className="cursor-pointer"
                      >
                        {area}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* 3. Schedule / Timeframe */}
              <div className="space-y-1.5">
                <label
                  htmlFor="hero-filter-when"
                  className="block text-xs font-semibold text-foreground/85"
                >
                  Schedule
                </label>
                <Select
                  value={discoverTimeframe}
                  onValueChange={(value) => {
                    if (value) setDiscoverTimeframe(value);
                  }}
                >
                  <SelectTrigger
                    id="hero-filter-when"
                    aria-label="Choose schedule timeframe"
                    className="h-11 w-full cursor-pointer rounded-xl border-input bg-background px-3.5 text-[13.5px] font-medium text-foreground shadow-2xs transition-colors hover:border-primary/45 focus-visible:border-primary dark:bg-input/25"
                  >
                    <span className="truncate">{selectedTimeframeLabel}</span>
                  </SelectTrigger>
                  <SelectContent align="start" sideOffset={6}>
                    {EVENT_TIMEFRAMES.map((item) => (
                      <SelectItem
                        key={item.value}
                        value={item.value}
                        className="cursor-pointer"
                      >
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* 4. Submit Action */}
              <Button
                type="submit"
                className="h-11 w-full cursor-pointer gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-xs transition-all hover:bg-primary/90 sm:col-span-2 lg:col-span-1 lg:w-auto"
              >
                <span>
                  {hasActiveFilter && !isLoading
                    ? `View ${matchedEvents.length} ${matchedEvents.length === 1 ? "Event" : "Events"}`
                    : "Find Events"}
                </span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          )}

          {activeTab === "volunteer" && (
            <div className="grid grid-cols-1 items-end gap-3.5 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]">
              {/* 1. Cause */}
              <div className="space-y-1.5">
                <label
                  htmlFor="hero-volunteer-cause"
                  className="block text-xs font-semibold text-foreground/85"
                >
                  Preferred cause
                </label>
                <Select
                  value={volunteerType}
                  onValueChange={(value) => {
                    if (value) setVolunteerType(value);
                  }}
                >
                  <SelectTrigger
                    id="hero-volunteer-cause"
                    aria-label="Choose preferred cause"
                    className="h-11 w-full cursor-pointer rounded-xl border-input bg-background px-3.5 text-[13.5px] font-medium text-foreground shadow-2xs transition-colors hover:border-primary/45 focus-visible:border-primary dark:bg-input/25"
                  >
                    <span className="truncate">
                      {volunteerType === "all" ? "Any cause" : volunteerType}
                    </span>
                  </SelectTrigger>
                  <SelectContent align="start" sideOffset={6}>
                    <SelectItem value="all" className="cursor-pointer">
                      Any cause
                    </SelectItem>
                    {EVENT_TYPES.map((type) => (
                      <SelectItem
                        key={type}
                        value={type}
                        className="cursor-pointer"
                      >
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* 2. Participation Role */}
              <div className="space-y-1.5">
                <label
                  htmlFor="hero-volunteer-role"
                  className="block text-xs font-semibold text-foreground/85"
                >
                  How you&apos;d like to help
                </label>
                <Select
                  value={volunteerRole}
                  onValueChange={(value) => {
                    if (value) setVolunteerRole(value as JoinParticipationRole);
                  }}
                >
                  <SelectTrigger
                    id="hero-volunteer-role"
                    aria-label="Choose participation role"
                    className="h-11 w-full cursor-pointer rounded-xl border-input bg-background px-3.5 text-[13.5px] font-medium text-foreground shadow-2xs transition-colors hover:border-primary/45 focus-visible:border-primary dark:bg-input/25"
                  >
                    <span className="truncate">
                      {selectedVolunteerRoleLabel}
                    </span>
                  </SelectTrigger>
                  <SelectContent align="start" sideOffset={6}>
                    {JOIN_PARTICIPATION_ROLES.map((item) => (
                      <SelectItem
                        key={item.value}
                        value={item.value}
                        className="cursor-pointer"
                      >
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* 3. Keyword Search */}
              <div className="space-y-1.5">
                <label
                  htmlFor="hero-volunteer-search"
                  className="block text-xs font-semibold text-foreground/85"
                >
                  Search by keyword or area
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <Input
                    id="hero-volunteer-search"
                    type="search"
                    placeholder="e.g. Mirpur, Blanket, Tree..."
                    value={volunteerKeyword}
                    onChange={(e) => setVolunteerKeyword(e.target.value)}
                    className="h-11 rounded-xl border-input bg-background pr-3.5 pl-10 text-[13.5px] shadow-2xs focus-visible:border-primary focus-visible:ring-primary/25 dark:bg-input/25"
                  />
                </div>
              </div>

              {/* 4. Submit Action */}
              <Button
                type="submit"
                className="h-11 w-full cursor-pointer gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-xs transition-all hover:bg-primary/90 sm:col-span-2 lg:col-span-1 lg:w-auto"
              >
                <span>Join a Drive</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          )}

          {activeTab === "organize" && (
            <div className="grid grid-cols-1 items-end gap-3.5 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]">
              {/* 1. Event Type */}
              <div className="space-y-1.5">
                <label
                  htmlFor="hero-host-type"
                  className="block text-xs font-semibold text-foreground/85"
                >
                  Drive category
                </label>
                <Select
                  value={hostType}
                  onValueChange={(value) => {
                    if (value) setHostType(value as EventType);
                  }}
                >
                  <SelectTrigger
                    id="hero-host-type"
                    aria-label="Choose event category to organize"
                    className="h-11 w-full cursor-pointer rounded-xl border-input bg-background px-3.5 text-[13.5px] font-medium text-foreground shadow-2xs transition-colors hover:border-primary/45 focus-visible:border-primary dark:bg-input/25"
                  >
                    <span className="truncate">{hostType}</span>
                  </SelectTrigger>
                  <SelectContent align="start" sideOffset={6}>
                    {EVENT_TYPES.map((type) => (
                      <SelectItem
                        key={type}
                        value={type}
                        className="cursor-pointer"
                      >
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* 2. Neighborhood */}
              <div className="space-y-1.5">
                <label
                  htmlFor="hero-host-location"
                  className="block text-xs font-semibold text-foreground/85"
                >
                  Neighborhood / Area
                </label>
                <Select
                  value={hostLocation}
                  onValueChange={(value) => {
                    if (value) setHostLocation(value);
                  }}
                >
                  <SelectTrigger
                    id="hero-host-location"
                    aria-label="Choose neighborhood to host"
                    className="h-11 w-full cursor-pointer rounded-xl border-input bg-background px-3.5 text-[13.5px] font-medium text-foreground shadow-2xs transition-colors hover:border-primary/45 focus-visible:border-primary dark:bg-input/25"
                  >
                    <span className="truncate">{hostLocation}</span>
                  </SelectTrigger>
                  <SelectContent align="start" sideOffset={6}>
                    {EVENT_LOCATIONS.map((area) => (
                      <SelectItem
                        key={area}
                        value={area}
                        className="cursor-pointer"
                      >
                        {area}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* 3. Optional Quick Title */}
              <div className="space-y-1.5">
                <label
                  htmlFor="hero-host-title"
                  className="block text-xs font-semibold text-foreground/85"
                >
                  Drive title idea (optional)
                </label>
                <Input
                  id="hero-host-title"
                  type="text"
                  placeholder="e.g. Winter Clothes Drive"
                  value={hostTitle}
                  onChange={(e) => setHostTitle(e.target.value)}
                  className="h-11 rounded-xl border-input bg-background px-3.5 text-[13.5px] shadow-2xs focus-visible:border-primary focus-visible:ring-primary/25 dark:bg-input/25"
                />
              </div>

              {/* 4. Submit Action */}
              <Button
                type="submit"
                className="h-11 w-full cursor-pointer gap-2 rounded-xl bg-brand-deep px-6 text-sm font-semibold text-brand-deep-foreground shadow-xs transition-all hover:bg-brand-deep/90 sm:col-span-2 lg:col-span-1 lg:w-auto dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90"
              >
                <span>Start Hosting</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          )}

          {/* Live Functional Status & Quick-Jump Preview Strip */}
          <div className="mt-4 border-t border-border/65 pt-3.5">
            {activeTab === "organize" ? (
              <p className="text-center text-xs text-muted-foreground">
                Your selected category, area, and title will pre-fill inside the{" "}
                <span className="font-semibold text-brand-deep dark:text-emerald-200">
                  Organizer Studio
                </span>{" "}
                so you can publish in under a minute.
              </p>
            ) : hasActiveFilter && !isLoading ? (
              <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/12 px-2.5 py-1 font-semibold text-primary">
                    <Sparkles className="size-3" aria-hidden="true" />
                    {matchedEvents.length}{" "}
                    {matchedEvents.length === 1
                      ? "matching drive"
                      : "matching drives"}
                  </span>

                  {previewEvents.map((ev) => (
                    <Link
                      key={ev.id}
                      href={getEventHref(ev, slugMap)}
                      className="inline-flex max-w-[230px] items-center gap-1 rounded-full border border-border/80 bg-muted/45 px-2.5 py-1 font-medium text-foreground/90 transition-colors hover:border-primary/45 hover:bg-accent hover:text-primary"
                    >
                      <span className="truncate">{ev.title}</span>
                      <ArrowUpRight
                        className="size-3 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                    </Link>
                  ))}

                  {matchedEvents.length === 0 && (
                    <span className="text-muted-foreground">
                      No upcoming drives match yet — broaden your filters or{" "}
                      <Link
                        href="/create-event"
                        className="font-semibold text-primary hover:underline"
                      >
                        host one
                      </Link>
                      .
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex cursor-pointer items-center gap-1 font-semibold text-muted-foreground transition-colors hover:text-primary"
                >
                  <RotateCcw className="size-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            ) : (
              <p className="text-center text-xs text-muted-foreground">
                Your participation powers real local action
                {!isLoading && upcomingEvents.length > 0 ? (
                  <>
                    {" "}
                    —{" "}
                    <span className="font-semibold text-brand-deep dark:text-emerald-200">
                      {upcomingEvents.length} upcoming{" "}
                      {upcomingEvents.length === 1 ? "drive" : "drives"}
                    </span>{" "}
                    open for volunteers across Bangladesh.
                  </>
                ) : (
                  " across neighborhoods in Bangladesh."
                )}
              </p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
