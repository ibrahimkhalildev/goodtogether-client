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
