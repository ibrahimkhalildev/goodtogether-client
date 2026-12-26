"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Calendar, MapPin, Tag, User } from "lucide-react";
import { Button } from "@/components/ui/button";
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
  PARTICIPATION_ROLES,
} from "@/config/events";

export function HeroSearchBar() {
  const router = useRouter();
  const [eventType, setEventType] = React.useState<string>("all");
  const [location, setLocation] = React.useState<string>("all");
  const [timeframe, setTimeframe] = React.useState<string>("any");
  const [role, setRole] = React.useState<string>("volunteer");

  const selectedTypeLabel =
    eventType === "all" ? "Choose an event" : eventType;
  const selectedLocationLabel =
    location === "all" ? "All areas" : location;
  const selectedTimeframeLabel =
    EVENT_TIMEFRAMES.find((item) => item.value === timeframe)?.label ??
    "Any upcoming date";
  const selectedRoleLabel =
    PARTICIPATION_ROLES.find((item) => item.value === role)?.label ??
    "Join as Volunteer";

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (role === "organizer") {
      router.push("/create-event");
      return;
    }

    const params = new URLSearchParams();
    if (eventType !== "all") params.set("type", eventType);
    if (location !== "all") params.set("location", location);
    if (timeframe !== "any") params.set("when", timeframe);

    const query = params.toString();
    router.push(query ? `/upcoming-events?${query}` : "/upcoming-events");
  };

  return (
    <div className="relative z-20 mx-auto -mt-10 max-w-5xl px-4 sm:-mt-12 sm:px-6 lg:px-8">
      <form
        onSubmit={handleSubmit}
        aria-label="Find upcoming community events"
        className="rounded-2xl border border-border/80 bg-card/98 p-3 shadow-[0_20px_50px_-14px_rgba(10,61,49,0.16)] backdrop-blur-md sm:p-4 dark:shadow-[0_20px_50px_-14px_rgba(0,0,0,0.5)]"
      >
        <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr_auto] lg:gap-2">
          {/* 1. Event Type */}
          <div className="flex items-center gap-3 rounded-xl px-2 py-1 transition-colors hover:bg-accent/45">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary/8 text-primary">
              <Tag className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <span className="block text-[11.5px] font-medium text-muted-foreground">
                I want to help
              </span>
              <Select
                value={eventType}
                onValueChange={(value) => {
                  if (value) setEventType(value);
                }}
              >
                <SelectTrigger
                  aria-label="Choose event type"
                  className="h-auto w-full border-0 bg-transparent p-0 text-[13.5px] font-semibold text-foreground shadow-none hover:bg-transparent focus-visible:ring-0 dark:bg-transparent dark:hover:bg-transparent"
                >
                  <span className="truncate">{selectedTypeLabel}</span>
                </SelectTrigger>
                <SelectContent align="start" sideOffset={8}>
                  <SelectItem value="all">Choose an event</SelectItem>
                  {EVENT_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="hidden h-9 w-px bg-border/80 lg:block"
          />

          {/* 2. Where */}
          <div className="flex items-center gap-3 rounded-xl px-2 py-1 transition-colors hover:bg-accent/45">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary/8 text-primary">
              <MapPin className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <span className="block text-[11.5px] font-medium text-muted-foreground">
                Where?
              </span>
              <Select
                value={location}
                onValueChange={(value) => {
                  if (value) setLocation(value);
                }}
              >
                <SelectTrigger
                  aria-label="Choose location"
                  className="h-auto w-full border-0 bg-transparent p-0 text-[13.5px] font-semibold text-foreground shadow-none hover:bg-transparent focus-visible:ring-0 dark:bg-transparent dark:hover:bg-transparent"
                >
                  <span className="truncate">{selectedLocationLabel}</span>
                </SelectTrigger>
                <SelectContent align="start" sideOffset={8}>
                  <SelectItem value="all">All areas</SelectItem>
                  {EVENT_LOCATIONS.map((area) => (
                    <SelectItem key={area} value={area}>
                      {area}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="hidden h-9 w-px bg-border/80 lg:block"
          />

          {/* 3. When */}
          <div className="flex items-center gap-3 rounded-xl px-2 py-1 transition-colors hover:bg-accent/45">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary/8 text-primary">
              <Calendar className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <span className="block text-[11.5px] font-medium text-muted-foreground">
                When?
              </span>
              <Select
                value={timeframe}
                onValueChange={(value) => {
                  if (value) setTimeframe(value);
                }}
              >
                <SelectTrigger
                  aria-label="Choose timeframe"
                  className="h-auto w-full border-0 bg-transparent p-0 text-[13.5px] font-semibold text-foreground shadow-none hover:bg-transparent focus-visible:ring-0 dark:bg-transparent dark:hover:bg-transparent"
                >
                  <span className="truncate">{selectedTimeframeLabel}</span>
                </SelectTrigger>
                <SelectContent align="start" sideOffset={8}>
                  {EVENT_TIMEFRAMES.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="hidden h-9 w-px bg-border/80 lg:block"
          />

          {/* 4. Role / Intent */}
          <div className="flex items-center gap-3 rounded-xl px-2 py-1 transition-colors hover:bg-accent/45">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary/8 text-primary">
              <User className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <span className="block text-[11.5px] font-medium text-muted-foreground">
                I want to
              </span>
              <Select
                value={role}
                onValueChange={(value) => {
                  if (value) setRole(value);
                }}
              >
                <SelectTrigger
                  aria-label="Choose how you want to participate"
                  className="h-auto w-full border-0 bg-transparent p-0 text-[13.5px] font-semibold text-foreground shadow-none hover:bg-transparent focus-visible:ring-0 dark:bg-transparent dark:hover:bg-transparent"
                >
                  <span className="truncate">{selectedRoleLabel}</span>
                </SelectTrigger>
                <SelectContent align="start" sideOffset={8}>
                  {PARTICIPATION_ROLES.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* 5. Submit CTA */}
          <Button
            type="submit"
            className="h-12 w-full cursor-pointer rounded-xl bg-brand-deep px-7 text-sm font-semibold text-brand-deep-foreground shadow-xs transition-colors hover:bg-brand-deep/90 sm:col-span-2 lg:col-span-1 lg:w-auto dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90"
          >
            Find Events
          </Button>
        </div>
      </form>
    </div>
  );
}
