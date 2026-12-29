"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { format, isBefore, startOfDay } from "date-fns";
import {
  Calendar,
  Eye,
  ImageOff,
  MapPin,
  Pencil,
  Trash2,
  User,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useEventHref } from "@/hooks/use-event-details";
import { cn } from "@/lib/utils";
import type { CommunityEvent } from "@/types/event";

interface ManageEventCardProps {
  event: CommunityEvent;
  onEdit: (event: CommunityEvent) => void;
  onDelete: (event: CommunityEvent) => void;
}

export function ManageEventCard({
  event,
  onEdit,
  onDelete,
}: ManageEventCardProps) {
  const eventHref = useEventHref(event);
  const [brokenImageUrl, setBrokenImageUrl] = React.useState<string | null>(
    null,
  );
  const imageError = brokenImageUrl === event.thumbnailUrl;

  const parsedDate = React.useMemo(
    () => new Date(event.eventDate),
    [event.eventDate],
  );
  const isPast = isBefore(startOfDay(parsedDate), startOfDay(new Date()));
  const formattedDate = format(parsedDate, "EEE, MMM d, yyyy");

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[0_14px_34px_-18px_rgba(10,61,49,0.16)] transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_22px_44px_-18px_rgba(10,61,49,0.22)] dark:shadow-[0_14px_34px_-18px_rgba(0,0,0,0.45)]">
      {/* Uniform 16:9 Cover Image */}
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

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent"
        />

        {/* Top-Left: Event Type Badge */}
        <div className="absolute top-3 left-3">
          <Badge className="rounded-full border border-white/20 bg-brand-deep/90 px-3 py-1 text-[11px] font-semibold text-white shadow-sm backdrop-blur-sm">
            {event.eventType}
          </Badge>
        </div>

        {/* Top-Right: Status Indicator */}
        <div className="absolute top-3 right-3">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-xs backdrop-blur-sm",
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
            {isPast ? "Completed" : "Upcoming"}
          </span>
        </div>

        {/* Bottom-Left: Date Chip */}
        <div className="absolute bottom-3 left-3">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-black/60 px-2.5 py-1 text-[11.5px] font-medium text-white backdrop-blur-xs">
            <Calendar
              className="size-3.5 text-emerald-300"
              aria-hidden="true"
            />
            {formattedDate}
          </span>
        </div>

        {/* Bottom-Right: Volunteer Count */}
        <div className="absolute right-3 bottom-3">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
            <Users className="size-3 text-emerald-300" aria-hidden="true" />
            {event.participantsCount}
          </span>
        </div>
      </div>

      {/* Equal-Height Content Body */}
      <div className="flex flex-1 flex-col p-5">
        <h2 className="line-clamp-2 font-heading text-[18px] leading-[1.3] font-bold tracking-tight text-brand-deep dark:text-emerald-50">
          {event.title}
        </h2>

        <div className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-primary">
          <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{event.location}</span>
        </div>

        <p className="mt-2.5 line-clamp-2 text-[13.5px] leading-relaxed text-muted-foreground">
          {event.description}
        </p>

        {/* Creator Attribution */}
        <div className="mt-4 flex items-center gap-1.5 border-t border-border/70 pt-3 text-xs text-muted-foreground">
          <User className="size-3.5 shrink-0 text-primary/80" aria-hidden="true" />
          <span className="truncate font-medium text-foreground/80">
            {event.creatorName}
          </span>
        </div>

        {/* Pinned Management Actions: View + Edit + Delete */}
        <div className="mt-auto grid grid-cols-[1fr_auto_auto] items-center gap-2 pt-4">
          <Button
            nativeButton={false}
            render={<Link href={eventHref} />}
            className="h-9.5 gap-1.5 rounded-xl border border-white/10 bg-brand-deep px-3.5 text-xs font-semibold text-brand-deep-foreground shadow-xs transition-all hover:bg-brand-deep/90 dark:border-emerald-300/20"
          >
            <Eye className="size-3.5" aria-hidden="true" />
            <span>View</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => onEdit(event)}
            className="h-9.5 cursor-pointer gap-1.5 rounded-xl border-primary/25 bg-accent/45 px-3.5 text-xs font-semibold text-brand-deep transition-colors hover:border-brand-deep/45 hover:bg-accent hover:text-primary dark:text-emerald-100"
          >
            <Pencil className="size-3.5" aria-hidden="true" />
            <span>Edit</span>
          </Button>

          <Button
            type="button"
            variant="destructive"
            onClick={() => onDelete(event)}
            aria-label={`Delete ${event.title}`}
            className="h-9.5 cursor-pointer gap-1.5 rounded-xl px-3.5 text-xs font-semibold"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            <span>Delete</span>
          </Button>
        </div>
      </div>
    </article>
  );
}
