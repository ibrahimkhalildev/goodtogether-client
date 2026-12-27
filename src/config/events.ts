export const EVENT_TYPES = [
  "Donation",
  "Cleanup",
  "Plantation",
  "Food Drive",
  "Education",
  "Healthcare",
] as const;

export type EventType = (typeof EVENT_TYPES)[number];

export const EVENT_LOCATIONS = [
  "Mirpur 10, Dhaka",
  "Mohammadpur, Dhaka",
  "Dhanmondi, Dhaka",
  "Uttara, Dhaka",
  "Banani, Dhaka",
  "Chattogram",
] as const;

export const EVENT_TIMEFRAMES = [
  { value: "any", label: "Any upcoming date" },
  { value: "this-week", label: "This week" },
  { value: "this-month", label: "This month" },
  { value: "next-quarter", label: "Next 3 months" },
] as const;

export const PARTICIPATION_ROLES = [
  { value: "volunteer", label: "Join as Volunteer" },
  { value: "organizer", label: "Host an Event" },
  { value: "donor", label: "Support a Drive" },
] as const;

export interface ThumbnailPreset {
  label: string;
  eventType: EventType;
  url: string;
}

export const EVENT_THUMBNAIL_PRESETS: readonly ThumbnailPreset[] = [
  {
    label: "Winter Clothes",
    eventType: "Donation",
    url: "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Blanket Relief",
    eventType: "Donation",
    url: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Cleanup",
    eventType: "Cleanup",
    url: "https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Tree Plantation",
    eventType: "Plantation",
    url: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80",
  },
];
