import { addDays, isBefore, isValid, startOfDay } from "date-fns";
import { z } from "zod";
import { EVENT_TYPES } from "@/config/events";

/** Returns local midnight of tomorrow — the earliest valid future event date. */
export function getTomorrowStart(): Date {
  return startOfDay(addDays(new Date(), 1));
}

export function isFutureEventDate(date: Date): boolean {
  if (!isValid(date)) return false;
  return !isBefore(startOfDay(date), getTomorrowStart());
}

export const eventFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Event title is required.")
    .min(5, "Event title must be at least 5 characters.")
    .max(120, "Event title must be 120 characters or fewer."),
  eventType: z.enum(EVENT_TYPES, {
    message: "Please select a valid event type.",
  }),
  eventDate: z
    .date({
      message: "Please select a future event date.",
    })
    .refine(
      (date) => isFutureEventDate(date),
      "Event date must be in the future (tomorrow or later).",
    ),
  location: z
    .string()
    .trim()
    .min(1, "Location / venue is required.")
    .min(3, "Location must be at least 3 characters.")
    .max(120, "Location must be 120 characters or fewer."),
  thumbnailUrl: z
    .string()
    .trim()
    .min(1, "Thumbnail image URL is required.")
    .refine(
      (value) => isPreviewableImageUrl(value),
      "Please enter a valid http(s) image URL or local /images/... path.",
    ),
  description: z
    .string()
    .trim()
    .min(1, "Event description is required.")
    .min(20, "Please provide at least 20 characters describing the drive.")
    .max(1500, "Description must be 1,500 characters or fewer."),
});

export type ValidatedEventForm = z.infer<typeof eventFormSchema>;

export function isPreviewableImageUrl(value: string): boolean {
  const trimmed = value.trim();
  if (/^\/images\/[^\s]+$/i.test(trimmed)) return true;
  if (!/^https?:\/\//i.test(trimmed)) return false;
  try {
    new URL(trimmed);
    return true;
  } catch {
    return false;
  }
}
