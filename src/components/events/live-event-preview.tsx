"use client";

import * as React from "react";
import Image from "next/image";
import { format } from "date-fns";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Circle,
  ImageIcon,
  ImageOff,
  MapPin,
  Sparkles,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  isFutureEventDate,
  isPreviewableImageUrl,
} from "@/lib/validators/event";
import type { AuthUser } from "@/types/auth";
import type { EventFormValues } from "@/types/event";

interface LiveEventPreviewProps {
  draft: EventFormValues;
  organizer: AuthUser;
}

function getInitials(name: string): string {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return letters || "GT";
}

export function LiveEventPreview({ draft, organizer }: LiveEventPreviewProps) {
  const [brokenUrl, setBrokenUrl] = React.useState<string | null>(null);

  const trimmedTitle = draft.title.trim();
  const trimmedLocation = draft.location.trim();
  const trimmedThumb = draft.thumbnailUrl.trim();
  const trimmedDescription = draft.description.trim();

  const validImageUrl = isPreviewableImageUrl(trimmedThumb);
  const isImageBroken = validImageUrl && brokenUrl === trimmedThumb;

  const readinessItems = [
    {
      label: "Clear event title (5+ chars)",
      done: trimmedTitle.length >= 5,
    },
    {
      label: "Event category selected",
      done: Boolean(draft.eventType),
    },
    {
      label: "Future date scheduled",
      done: Boolean(draft.eventDate && isFutureEventDate(draft.eventDate)),
    },
    {
      label: "Local venue specified",
      done: trimmedLocation.length >= 3,
    },
    {
      label: "Valid cover image URL",
      done: validImageUrl && !isImageBroken,
    },
    {
      label: "Mission details (20+ chars)",
      done: trimmedDescription.length >= 20,
    },
  ] as const;

  const completedCount = readinessItems.filter((item) => item.done).length;
  const progressPercent = Math.round(
    (completedCount / readinessItems.length) * 100,
  );

  return (
    <aside
      aria-label="Live event preview and readiness checklist"
      className="space-y-5 lg:sticky lg:top-24"
    >
      {/* Live Upcoming Event Card Preview */}
      <div className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_24px_55px_-16px_rgba(10,61,49,0.14)] dark:shadow-[0_24px_55px_-16px_rgba(0,0,0,0.45)]">
        {/* Preview Header Bar */}
        <div className="flex items-center justify-between border-b border-border/75 bg-muted/45 px-5 py-3">
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-brand-deep uppercase dark:text-emerald-200">
            <span className="size-2 animate-pulse rounded-full bg-primary" />
            Live Card Preview
          </span>
          <span className="text-[11px] font-medium text-muted-foreground">
            As seen on Upcoming Events
          </span>
        </div>

        {/* Cover Thumbnail */}
        <div className="relative aspect-video w-full overflow-hidden bg-gradient-to-br from-brand-deep/12 via-primary/10 to-accent">
          {validImageUrl && !isImageBroken ? (
            <Image
              src={trimmedThumb}
              alt={trimmedTitle || "Event cover preview"}
              fill
              unoptimized
              onError={() => setBrokenUrl(trimmedThumb)}
              className="object-cover transition-transform duration-500"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-deep/10 text-brand-deep dark:bg-emerald-300/15 dark:text-emerald-300">
                {isImageBroken ? (
                  <ImageOff className="size-5" aria-hidden="true" />
                ) : (
                  <ImageIcon className="size-5" aria-hidden="true" />
                )}
              </span>
              <p className="text-xs font-semibold text-brand-deep dark:text-emerald-100">
                {isImageBroken
                  ? "Image could not be loaded"
                  : "Cover photo appears here"}
              </p>
              <p className="max-w-[220px] text-[11px] text-muted-foreground">
                {isImageBroken
                  ? "Check the thumbnail link or pick a quick preset."
                  : "Paste an image URL or choose a quick preset to preview."}
              </p>
            </div>
          )}

          {/* Category Pill Overlay */}
          <div className="absolute top-3 left-3">
            <Badge className="rounded-full border border-white/20 bg-brand-deep/90 px-3 py-1 text-[11px] font-semibold text-white shadow-sm backdrop-blur-sm">
              {draft.eventType}
            </Badge>
          </div>

          {/* Date Pill Overlay */}
          {draft.eventDate && (
            <div className="absolute right-3 bottom-3 rounded-lg bg-background/92 px-2.5 py-1 text-[11.5px] font-semibold text-brand-deep shadow-sm backdrop-blur-sm dark:text-emerald-100">
              {format(draft.eventDate, "dd MMM yyyy")}
            </div>
          )}
        </div>

        {/* Preview Card Body */}
        <div className="space-y-4 p-5">
          <div>
            <h3 className="line-clamp-2 font-heading text-lg leading-snug font-bold text-brand-deep dark:text-emerald-50">
              {trimmedTitle || "Winter Clothes Distribution – Mirpur 10, Dhaka"}
            </h3>
            <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
              {trimmedDescription ||
                "Your community drive description will appear here so local neighbors immediately understand how to join and help."}
            </p>
          </div>

          <div className="space-y-2 border-y border-border/70 py-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <MapPin
                className="size-3.5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span className="truncate font-medium text-foreground/85">
                {trimmedLocation || "Mohammadpur Town Hall, Dhaka"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar
                className="size-3.5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span className="font-medium text-foreground/85">
                {draft.eventDate
                  ? format(draft.eventDate, "EEEE, dd MMMM yyyy")
                  : "Pick a future date"}
              </span>
            </div>
          </div>

          {/* Organizer + Mock CTA Footer (matching brand-deep button color) */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <Avatar className="size-7 ring-1 ring-primary/25">
                <AvatarImage src={organizer.photoURL} alt={organizer.name} />
                <AvatarFallback className="bg-primary/15 text-[10px] font-bold text-primary">
                  {getInitials(organizer.name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-foreground">
                  {organizer.name}
                </p>
                <p className="text-[10.5px] text-muted-foreground">Organizer</p>
              </div>
            </div>

            <span
              aria-hidden="true"
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-brand-deep px-3.5 text-xs font-semibold text-brand-deep-foreground opacity-90 dark:border dark:border-emerald-300/20"
            >
              <span>View Event</span>
              <ArrowRight className="size-3.5" />
            </span>
          </div>
        </div>
      </div>

      {/* Publishing Readiness Checklist Card */}
      <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-[0_14px_35px_-16px_rgba(10,61,49,0.12)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary/12 text-primary">
              <Sparkles className="size-3.5" aria-hidden="true" />
            </span>
            <h3 className="font-heading text-sm font-bold text-brand-deep dark:text-emerald-50">
              Publish Readiness
            </h3>
          </div>
          <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-brand-deep dark:text-emerald-200">
            {completedCount}/{readinessItems.length}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-brand-deep transition-all duration-300 dark:bg-primary"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
          {readinessItems.map((item) => (
            <li
              key={item.label}
              className={cn(
                "flex items-center gap-2 text-xs font-medium transition-colors",
                item.done ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {item.done ? (
                <CheckCircle2
                  className="size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
              ) : (
                <Circle
                  className="size-4 shrink-0 opacity-45"
                  aria-hidden="true"
                />
              )}
              <span>{item.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
