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
    url: "https://images.unsplash.com/photo-1621451537084-482c73073a0f?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Tree Plantation",
    eventType: "Plantation",
    url: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80",
  },
];

export const JOIN_PARTICIPATION_ROLES = [
  {
    value: "Volunteer",
    label: "On-site Volunteer",
    hint: "Help directly at the venue",
  },
  {
    value: "Donor",
    label: "Supply Donor",
    hint: "Contribute items or essentials",
  },
  {
    value: "Support",
    label: "Coordination Support",
    hint: "Assist with check-in & outreach",
  },
] as const;

export const EVENT_TYPE_HIGHLIGHTS: Record<EventType, readonly string[]> = {
  Donation: [
    "Bring clean, gently used items or help sort donated bundles at the check-in desk.",
    "Volunteers coordinate respectful, queue-managed distribution for local families.",
    "All collection records and distribution counts are logged transparently on-site.",
  ],
  Cleanup: [
    "Biodegradable waste bags, protective gloves, and basic tools are arranged at check-in.",
    "Wear comfortable closed-toe shoes, sun protection, and bring a refillable water bottle.",
    "Collected recyclables are separated with local eco-partners after the drive.",
  ],
  Plantation: [
    "Native saplings, soil preparation tools, and watering cans are provided at the site.",
    "Small volunteer teams pair up to plant, stake, and map newly planted trees.",
    "Community stewards follow up on weekly watering and sapling care after the event.",
  ],
  "Food Drive": [
    "Hygienic meal packing and serving stations follow community food-safety guidelines.",
    "Volunteers help with packaging, logistics, and warm distribution to neighbors.",
    "Extra hands for transport and clean-up after distribution are always welcome.",
  ],
  Education: [
    "Assist students with reading circles, mentoring sessions, or distributing study kits.",
    "No formal teaching license required — patience and encouragement go a long way.",
    "Session materials, notebooks, and activity sheets are prepared by the host team.",
  ],
  Healthcare: [
    "Support patient registration, queue guidance, and wellness awareness booths.",
    "Licensed medical volunteers lead all health screenings and blood collection desks.",
    "Follow on-site hygiene protocols and coordinate with the lead health coordinator.",
  ],
};
