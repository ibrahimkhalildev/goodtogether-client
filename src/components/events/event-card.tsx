"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { differenceInCalendarDays, format, startOfDay } from "date-fns";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ImageOff,
  MapPin,
  Users,
} from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useEventHref, useJoinedEventIds } from "@/hooks/use-event-details";
import type { CommunityEvent } from "@/types/event";

interface EventCardProps {
  event: CommunityEvent;
}

function getCountdownLabel(eventDate: Date): string {
  const diff = differenceInCalendarDays(
    startOfDay(eventDate),
    startOfDay(new Date()),
  );
  if (diff <= 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff < 7) return `In ${diff} days`;
  const weeks = Math.round(diff / 7);
  if (diff < 30) return weeks === 1 ? "In 1 week" : `In ${weeks} weeks`;
  return format(eventDate, "MMM d");
}

export function EventCard({ event }: EventCardProps) {
  const { user } = useAuth();
  const joinedEventIds = useJoinedEventIds(user?.email);
  const eventHref = useEventHref(event);
  const isJoined = joinedEventIds.has(event.id);
  const [brokenImageUrl, setBrokenImageUrl] = React.useState<string | null>(
    null,
  );
  const imageError = brokenImageUrl === event.thumbnailUrl;
  const parsedDate = React.useMemo(
    () => new Date(event.eventDate),
    [event.eventDate],
  );

  const monthShort = format(parsedDate, "MMM");
  const dayNumber = format(parsedDate, "dd");
  const fullFormattedDate = format(parsedDate, "EEE, dd MMM yyyy");
  const countdown = getCountdownLabel(parsedDate);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[0_14px_34px_-18px_rgba(10,61,49,0.16)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_24px_48px_-18px_rgba(10,61,49,0.24)] dark:shadow-[0_14px_34px_-18px_rgba(0,0,0,0.45)]">
      {/* Uniform 16:9 Cover Media Frame */}
      <div className="relative aspect-video w-full shrink-0 overflow-hidden bg-muted">
        {imageError ? (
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
            onError={() => setBrokenImageUrl(event.thumbnailUrl)}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}

        {/* Subtle bottom scrim for crisp badge contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent"
        />

        {/* Top-Left: Event Type Badge */}
        <div className="absolute top-3 left-3">
          <Badge className="rounded-full border border-white/20 bg-brand-deep/90 px-3 py-1 text-[11px] font-semibold text-white shadow-sm backdrop-blur-sm">
            {event.eventType}
          </Badge>
        </div>

        {/* Top-Right: Signature Tear-Off Calendar Date Tile */}
        <div
          aria-hidden="true"
          className="absolute top-3 right-3 flex w-12 flex-col overflow-hidden rounded-xl bg-white text-center shadow-md ring-1 ring-black/10 dark:bg-card dark:ring-white/15"
        >
          <span className="bg-brand-deep py-0.5 text-[9.5px] font-bold tracking-wider text-emerald-200 uppercase">
            {monthShort}
          </span>
          <span className="py-1 font-heading text-base leading-none font-extrabold text-brand-deep dark:text-emerald-50">
            {dayNumber}
          </span>
        </div>

        {/* Bottom-Left: Countdown Pill + Joined Indicator */}
        <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/92 px-2.5 py-0.5 text-[11px] font-semibold text-brand-deep shadow-xs backdrop-blur-sm dark:bg-card/92 dark:text-emerald-200">
            <span className="size-1.5 rounded-full bg-primary" />
            {countdown}
          </span>

          {isJoined && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground shadow-xs">
              <CheckCircle2 className="size-3" aria-hidden="true" />
              Joined
            </span>
          )}
        </div>

        {/* Bottom-Right: Volunteer Count */}
        <div className="absolute right-3 bottom-3">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
            <Users className="size-3 text-emerald-300" aria-hidden="true" />
            {event.participantsCount} joined
          </span>
        </div>
      </div>

      {/* Equal-Height Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <h2 className="line-clamp-2 font-heading text-[18px] leading-[1.3] font-bold tracking-tight text-brand-deep transition-colors group-hover:text-primary dark:text-emerald-50 dark:group-hover:text-emerald-300">
          <Link
            href={eventHref}
            className="outline-none focus-visible:underline"
          >
            {event.title}
          </Link>
        </h2>

        <p className="mt-2 line-clamp-2 text-[13.5px] leading-relaxed text-muted-foreground">
          {event.description}
        </p>

        {/* Metadata List */}
        <div className="mt-4 space-y-2 border-t border-border/70 pt-3.5 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <MapPin
              className="size-3.5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span className="truncate font-medium text-foreground/85">
              {event.location}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar
              className="size-3.5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span className="font-medium text-foreground/85">
              {fullFormattedDate}
            </span>
          </div>
        </div>

        {/* Pinned Footer CTA */}
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <p className="min-w-0 truncate text-[11.5px] text-muted-foreground">
            By{" "}
            <span className="font-semibold text-foreground/85">
              {event.creatorName}
            </span>
          </p>

          <Button
            nativeButton={false}
            render={<Link href={eventHref} />}
            className="h-9.5 shrink-0 gap-1.5 rounded-xl border border-white/10 bg-brand-deep px-4 text-xs font-semibold text-brand-deep-foreground shadow-xs transition-all hover:bg-brand-deep/90 dark:border-emerald-300/20"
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
