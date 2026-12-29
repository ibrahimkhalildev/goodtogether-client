"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  differenceInCalendarDays,
  format,
  isBefore,
  startOfDay,
} from "date-fns";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ImageOff,
  MapPin,
  UserMinus,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useEventHref } from "@/hooks/use-event-details";
import { cn } from "@/lib/utils";
import type { JoinedEventItem } from "@/types/event";

interface JoinedEventCardProps {
  item: JoinedEventItem;
  onLeave: (item: JoinedEventItem) => void;
}

function getCountdownLabel(eventDate: Date): string {
  const diff = differenceInCalendarDays(
    startOfDay(eventDate),
    startOfDay(new Date()),
  );
  if (diff < 0) return "Completed";
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff < 7) return `In ${diff} days`;
  const weeks = Math.round(diff / 7);
  if (diff < 30) return weeks === 1 ? "In 1 week" : `In ${weeks} weeks`;
  return format(eventDate, "MMM d");
}

export function JoinedEventCard({ item, onLeave }: JoinedEventCardProps) {
  const { event, record } = item;
  const eventHref = useEventHref(event);
  const [brokenImageUrl, setBrokenImageUrl] = React.useState<string | null>(
    null,
  );

  const parsedDate = React.useMemo(
    () => new Date(event.eventDate),
    [event.eventDate],
  );
  const isPast = isBefore(startOfDay(parsedDate), startOfDay(new Date()));
  const monthShort = format(parsedDate, "MMM");
  const dayNumber = format(parsedDate, "dd");
  const fullFormattedDate = format(parsedDate, "EEE, dd MMM yyyy");
  const joinedFormattedDate = format(new Date(record.joinedAt), "dd MMM yyyy");
  const countdown = getCountdownLabel(parsedDate);
  const isImageBroken = brokenImageUrl === event.thumbnailUrl;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[0_14px_34px_-18px_rgba(10,61,49,0.16)] transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_24px_48px_-18px_rgba(10,61,49,0.22)] dark:shadow-[0_14px_34px_-18px_rgba(0,0,0,0.45)]">
      {/* Uniform 16:9 Cover Media Frame */}
      <div className="relative aspect-video w-full shrink-0 overflow-hidden bg-muted">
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
            onError={() => setBrokenImageUrl(event.thumbnailUrl)}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}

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

        {/* Bottom-Left: Countdown + Confirmed Joined Pill */}
        <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-1.5">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-xs backdrop-blur-sm",
              isPast
                ? "bg-black/60 text-white/85"
                : "bg-white/92 text-brand-deep dark:bg-card/92 dark:text-emerald-200",
            )}
          >
            <span
              className={cn(
                "size-1.5 rounded-full",
                isPast ? "bg-slate-400" : "bg-primary",
              )}
            />
            {countdown}
          </span>

          <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground shadow-xs">
            <CheckCircle2 className="size-3" aria-hidden="true" />
            Joined
          </span>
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

        {/* Event Logistics */}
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

        {/* Participation Receipt Strip */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/20 bg-primary/8 px-3 py-2 text-[11.5px]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-brand-deep dark:text-emerald-100">
            <CheckCircle2
              className="size-3.5 shrink-0 text-primary"
              aria-hidden="true"
            />
            Role: {record.role}
          </span>
          <span className="text-muted-foreground">
            Joined {joinedFormattedDate}
          </span>
        </div>

        {/* Pinned Footer Actions */}
        <div className="mt-auto flex items-center gap-2 pt-4">
          <Button
            nativeButton={false}
            render={<Link href={eventHref} />}
            className="h-9.5 flex-1 gap-1.5 rounded-xl border border-white/10 bg-brand-deep px-4 text-xs font-semibold text-brand-deep-foreground shadow-xs transition-all hover:bg-brand-deep/90 dark:border-emerald-300/20"
          >
            <span>View Event</span>
            <ArrowRight
              className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Button>

          {!isPast && (
            <Button
              type="button"
              variant="outline"
              onClick={() => onLeave(item)}
              aria-label={`Cancel participation in ${event.title}`}
              className="h-9.5 shrink-0 cursor-pointer gap-1.5 rounded-xl border-border px-3 text-xs font-semibold text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
            >
              <UserMinus className="size-3.5" aria-hidden="true" />
              <span>Leave</span>
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
