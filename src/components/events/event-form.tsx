"use client";

import * as React from "react";
import { format, isBefore } from "date-fns";
import {
  CalendarIcon,
  CalendarPlus,
  ImageIcon,
  Loader2,
  MapPin,
  RotateCcw,
  Save,
  ShieldCheck,
  Tag,
  Type,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import {
  EVENT_LOCATIONS,
  EVENT_THUMBNAIL_PRESETS,
  EVENT_TYPES,
  type EventType,
} from "@/config/events";
import { cn } from "@/lib/utils";
import {
  eventFormSchema,
  getTomorrowStart,
  type ValidatedEventForm,
} from "@/lib/validators/event";
import type { EventFormValues } from "@/types/event";

export type EventFieldKey =
  | "title"
  | "eventType"
  | "eventDate"
  | "location"
  | "thumbnailUrl"
  | "description";

export type EventFieldErrors = Partial<Record<EventFieldKey, string>>;

export interface EventFormProps {
  mode?: "create" | "edit";
  creatorEmail: string;
  initialValues?: Partial<EventFormValues>;
  submitLabel?: string;
  onDraftChange?: (draft: EventFormValues) => void;
  onSubmit: (
    data: ValidatedEventForm,
  ) => Promise<EventFieldErrors | void> | EventFieldErrors | void;
}

function SectionHeading({
  step,
  title,
  subtitle,
}: {
  step: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-brand-deep font-heading text-xs font-bold text-brand-deep-foreground shadow-2xs dark:border dark:border-emerald-300/20">
        {step}
      </span>
      <div>
        <h2 className="font-heading text-[15px] leading-snug font-bold text-brand-deep dark:text-emerald-50">
          {title}
        </h2>
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  );
}

export function EventForm({
  mode = "create",
  creatorEmail,
  initialValues,
  submitLabel,
  onDraftChange,
  onSubmit,
}: EventFormProps) {
  const [title, setTitle] = React.useState(initialValues?.title ?? "");
  const [eventType, setEventType] = React.useState<EventType>(
    initialValues?.eventType ?? "Donation",
  );
  const [eventDate, setEventDate] = React.useState<Date | undefined>(
    initialValues?.eventDate,
  );
  const [datePickerOpen, setDatePickerOpen] = React.useState(false);
  const [location, setLocation] = React.useState(initialValues?.location ?? "");
  const [thumbnailUrl, setThumbnailUrl] = React.useState(
    initialValues?.thumbnailUrl ?? "",
  );
  const [description, setDescription] = React.useState(
    initialValues?.description ?? "",
  );
  const [errors, setErrors] = React.useState<EventFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const tomorrowStart = React.useMemo(() => getTomorrowStart(), []);
  const trimmedThumbnail = thumbnailUrl.trim();

  React.useEffect(() => {
    onDraftChange?.({
      title,
      eventType,
      eventDate,
      location,
      thumbnailUrl,
      description,
    });
  }, [
    title,
    eventType,
    eventDate,
    location,
    thumbnailUrl,
    description,
    onDraftChange,
  ]);

  const clearFieldError = (field: EventFieldKey) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleApplyPreset = (url: string, presetType: EventType) => {
    setThumbnailUrl(url);
    setEventType(presetType);
    clearFieldError("thumbnailUrl");
    clearFieldError("eventType");
  };

  const handleReset = () => {
    setTitle(initialValues?.title ?? "");
    setEventType(initialValues?.eventType ?? "Donation");
    setEventDate(initialValues?.eventDate);
    setLocation(initialValues?.location ?? "");
    setThumbnailUrl(initialValues?.thumbnailUrl ?? "");
    setDescription(initialValues?.description ?? "");
    setErrors({});
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const parsed = eventFormSchema.safeParse({
      title,
      eventType,
      eventDate,
      location,
      thumbnailUrl,
      description,
    });

    if (!parsed.success) {
      const nextErrors: EventFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as EventFieldKey | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);

      const firstMessage =
        nextErrors.title ??
        nextErrors.eventType ??
        nextErrors.eventDate ??
        nextErrors.location ??
        nextErrors.thumbnailUrl ??
        nextErrors.description ??
        "Please fix the highlighted fields before continuing.";

      toast.add({
        title: "Please review the event details",
        description: firstMessage,
        type: "error",
      });
      return;
    }

    if (!/^https?:\/\//i.test(parsed.data.thumbnailUrl)) {
      const msg = "A valid http(s) thumbnail image URL is required.";
      setErrors({ thumbnailUrl: msg });
      toast.add({
        title: "Please review the event details",
        description: msg,
        type: "error",
      });
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const serverErrors = await onSubmit(parsed.data);
      if (serverErrors && Object.keys(serverErrors).length > 0) {
        setErrors(serverErrors);
        return;
      }

      if (mode === "create") {
        handleReset();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const resolvedSubmitLabel =
    submitLabel ??
    (mode === "edit" ? "Save Event Changes" : "Publish Community Event");

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-7">
      {/* Section 01: Core Identity */}
      <div className="space-y-4">
        <SectionHeading
          step="01"
          title="Event Basics"
          subtitle="Give your social service drive a clear name, category, and future date."
        />

        {/* Event Title */}
        <div className="space-y-1.5">
          <Label
            htmlFor="event-title"
            className="text-[13px] font-semibold text-foreground"
          >
            Event Title <span className="text-destructive">*</span>
          </Label>
          <div className="relative">
            <Type
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="event-title"
              name="title"
              type="text"
              placeholder="e.g. Winter Clothes Distribution – Mirpur 10, Dhaka"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                clearFieldError("title");
              }}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? "event-title-error" : undefined}
              className="h-11 rounded-xl border-input bg-background pr-3.5 pl-10 text-sm shadow-2xs transition-colors focus-visible:border-brand-deep focus-visible:ring-brand-deep/20 dark:bg-input/25 dark:focus-visible:border-primary"
            />
          </div>
          {errors.title && (
            <p
              id="event-title-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {errors.title}
            </p>
          )}
        </div>

        {/* Event Type + Event Date */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Event Type Dropdown */}
          <div className="space-y-1.5">
            <Label
              htmlFor="event-type"
              className="text-[13px] font-semibold text-foreground"
            >
              Event Type <span className="text-destructive">*</span>
            </Label>
            <Select
              value={eventType}
              onValueChange={(value) => {
                if (value) {
                  setEventType(value as EventType);
                  clearFieldError("eventType");
                }
              }}
              disabled={isSubmitting}
            >
              <SelectTrigger
                id="event-type"
                aria-label="Select event type"
                aria-invalid={Boolean(errors.eventType)}
                className="h-11 w-full cursor-pointer rounded-xl border-input bg-background px-3.5 text-sm font-medium text-foreground shadow-2xs transition-colors hover:border-brand-deep/40 focus-visible:border-brand-deep focus-visible:ring-brand-deep/20 data-popup-open:border-brand-deep data-popup-open:ring-3 data-popup-open:ring-brand-deep/15 dark:bg-input/25 dark:data-popup-open:border-primary"
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Tag
                    className="size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span className="truncate">{eventType}</span>
                </span>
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
            {errors.eventType && (
              <p role="alert" className="text-xs font-medium text-destructive">
                {errors.eventType}
              </p>
            )}
          </div>

          {/* Event Date Picker (Future-only) */}
          <div className="space-y-1.5">
            <Label
              htmlFor="event-date"
              className="text-[13px] font-semibold text-foreground"
            >
              Event Date <span className="text-destructive">*</span>
            </Label>
            <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
              <PopoverTrigger
                render={
                  <Button
                    id="event-date"
                    type="button"
                    variant="outline"
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.eventDate)}
                    aria-describedby={
                      errors.eventDate ? "event-date-error" : "event-date-hint"
                    }
                    className={cn(
                      "h-11 w-full cursor-pointer justify-between rounded-xl border-input bg-background px-3.5 text-sm font-medium shadow-2xs transition-colors hover:border-brand-deep/40 hover:bg-background focus-visible:border-brand-deep focus-visible:ring-brand-deep/20 dark:bg-input/25",
                      !eventDate && "font-normal text-muted-foreground",
                      errors.eventDate &&
                        "border-destructive ring-3 ring-destructive/20",
                    )}
                  />
                }
              >
                <span className="flex items-center gap-2.5 truncate">
                  <CalendarIcon
                    className="size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span>
                    {eventDate
                      ? format(eventDate, "dd MMM yyyy")
                      : "Select a future date"}
                  </span>
                </span>
                <span className="text-[11px] font-semibold text-primary">
                  Pick
                </span>
              </PopoverTrigger>

              <PopoverContent
                align="start"
                sideOffset={8}
                className="w-auto rounded-2xl p-2 shadow-xl"
              >
                <Calendar
                  mode="single"
                  selected={eventDate}
                  defaultMonth={
                    eventDate && !isBefore(eventDate, tomorrowStart)
                      ? eventDate
                      : tomorrowStart
                  }
                  startMonth={tomorrowStart}
                  disabled={{ before: tomorrowStart }}
                  onSelect={(selected) => {
                    setEventDate(selected);
                    clearFieldError("eventDate");
                    if (selected) {
                      setDatePickerOpen(false);
                    }
                  }}
                />
              </PopoverContent>
            </Popover>

            {errors.eventDate ? (
              <p
                id="event-date-error"
                role="alert"
                className="text-xs font-medium text-destructive"
              >
                {errors.eventDate}
              </p>
            ) : (
              <p
                id="event-date-hint"
                className="text-[11.5px] text-muted-foreground"
              >
                Past dates are disabled — select tomorrow or later.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="h-px bg-border/75" aria-hidden="true" />

      {/* Section 02: Venue & Cover Image */}
      <div className="space-y-4">
        <SectionHeading
          step="02"
          title="Venue & Cover Visual"
          subtitle="Tell volunteers where to meet and add an inspiring cover thumbnail."
        />

        {/* Location */}
        <div className="space-y-2">
          <Label
            htmlFor="event-location"
            className="text-[13px] font-semibold text-foreground"
          >
            Location / Venue <span className="text-destructive">*</span>
          </Label>
          <div className="relative">
            <MapPin
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="event-location"
              name="location"
              type="text"
              placeholder="e.g. Mohammadpur Town Hall, Dhaka"
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                clearFieldError("location");
              }}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.location)}
              aria-describedby={
                errors.location ? "event-location-error" : undefined
              }
              className="h-11 rounded-xl border-input bg-background pr-3.5 pl-10 text-sm shadow-2xs transition-colors focus-visible:border-brand-deep focus-visible:ring-brand-deep/20 dark:bg-input/25 dark:focus-visible:border-primary"
            />
          </div>

          {/* Quick Local Area Suggestions */}
          <div className="flex flex-wrap items-center gap-1.5">
            {EVENT_LOCATIONS.slice(0, 4).map((area) => {
              const active = location.trim() === area;
              return (
                <button
                  key={area}
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    setLocation(area);
                    clearFieldError("location");
                  }}
                  className={cn(
                    "cursor-pointer rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                    active
                      ? "border-brand-deep bg-brand-deep text-brand-deep-foreground"
                      : "border-border/80 bg-muted/45 text-muted-foreground hover:border-brand-deep/40 hover:text-brand-deep dark:hover:text-emerald-200",
                  )}
                >
                  {area}
                </button>
              );
            })}
          </div>

          {errors.location && (
            <p
              id="event-location-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {errors.location}
            </p>
          )}
        </div>

        {/* Thumbnail Image URL */}
        <div className="space-y-2">
          <Label
            htmlFor="event-thumbnail"
            className="text-[13px] font-semibold text-foreground"
          >
            Thumbnail Image URL <span className="text-destructive">*</span>
          </Label>
          <div className="relative">
            <ImageIcon
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="event-thumbnail"
              name="thumbnailUrl"
              type="url"
              placeholder="https://images.unsplash.com/photo-..."
              value={thumbnailUrl}
              onChange={(e) => {
                setThumbnailUrl(e.target.value);
                clearFieldError("thumbnailUrl");
              }}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.thumbnailUrl)}
              aria-describedby={
                errors.thumbnailUrl ? "event-thumbnail-error" : undefined
              }
              className="h-11 rounded-xl border-input bg-background pr-3.5 pl-10 text-sm shadow-2xs transition-colors focus-visible:border-brand-deep focus-visible:ring-brand-deep/20 dark:bg-input/25 dark:focus-visible:border-primary"
            />
          </div>

          {/* Preset Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11.5px] font-medium text-muted-foreground">
              Quick presets:
            </span>
            {EVENT_THUMBNAIL_PRESETS.map((preset) => {
              const selected = trimmedThumbnail === preset.url;
              return (
                <button
                  key={preset.label}
                  type="button"
                  disabled={isSubmitting}
                  onClick={() =>
                    handleApplyPreset(preset.url, preset.eventType)
                  }
                  className={cn(
                    "cursor-pointer rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                    selected
                      ? "border-brand-deep bg-brand-deep text-brand-deep-foreground"
                      : "border-primary/20 bg-accent/65 text-brand-deep hover:border-brand-deep/45 hover:bg-accent dark:text-emerald-200",
                  )}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {errors.thumbnailUrl && (
            <p
              id="event-thumbnail-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {errors.thumbnailUrl}
            </p>
          )}
        </div>
      </div>

      <div className="h-px bg-border/75" aria-hidden="true" />

      {/* Section 03: Mission Description & Publish */}
      <div className="space-y-4">
        <SectionHeading
          step="03"
          title="Mission & Volunteer Details"
          subtitle="Share goals, needed supplies, and how community members can participate."
        />

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label
              htmlFor="event-description"
              className="text-[13px] font-semibold text-foreground"
            >
              Event Description <span className="text-destructive">*</span>
            </Label>
            <span className="text-[11.5px] text-muted-foreground">
              {description.trim().length} / 1500
            </span>
          </div>
          <Textarea
            id="event-description"
            name="description"
            rows={4}
            placeholder="Describe who this drive supports, meeting instructions, items being distributed, or volunteer roles..."
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              clearFieldError("description");
            }}
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description ? "event-description-error" : undefined
            }
            className="min-h-[124px] resize-y rounded-xl border-input bg-background px-3.5 py-3 text-sm leading-relaxed shadow-2xs transition-colors focus-visible:border-brand-deep focus-visible:ring-brand-deep/20 dark:bg-input/25 dark:focus-visible:border-primary"
          />
          {errors.description && (
            <p
              id="event-description-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {errors.description}
            </p>
          )}
        </div>

        {/* Verified Organizer Ownership Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-deep/15 bg-accent/55 px-4 py-3 text-xs sm:text-[13px] dark:border-emerald-300/15">
          <span className="inline-flex items-center gap-2 font-medium text-muted-foreground">
            <ShieldCheck
              className="size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            Organizer email linked for ownership:
          </span>
          <span className="font-semibold text-brand-deep dark:text-emerald-200">
            {creatorEmail}
          </span>
        </div>

        {/* Footer Actions — Primary CTA uses Top Header / Footer brand-deep color */}
        <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <Button
            type="button"
            variant="ghost"
            disabled={isSubmitting}
            onClick={handleReset}
            className="h-11 cursor-pointer gap-2 rounded-xl px-4 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Reset Form
          </Button>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-12 flex-1 cursor-pointer gap-2 rounded-xl border border-white/10 bg-brand-deep px-7 text-sm font-semibold text-brand-deep-foreground shadow-md transition-all hover:bg-brand-deep/90 focus-visible:ring-brand-deep/40 disabled:cursor-not-allowed sm:flex-initial dark:border-emerald-300/25 dark:hover:bg-brand-deep/80"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                <span>
                  {mode === "edit"
                    ? "Saving changes..."
                    : "Publishing event..."}
                </span>
              </>
            ) : (
              <>
                {mode === "edit" ? (
                  <Save className="size-4" aria-hidden="true" />
                ) : (
                  <CalendarPlus className="size-4" aria-hidden="true" />
                )}
                <span>{resolvedSubmitLabel}</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}
