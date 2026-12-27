import { addDays, isBefore, startOfDay, subDays } from "date-fns";
import type { EventType } from "@/config/events";
import type { CommunityEvent, CreateEventInput } from "@/types/event";

const LEGACY_KEYS = ["goodtogether_events_v2", "goodtogether_events_v1"] as const;
const EVENTS_STORAGE_KEY = "goodtogether_events_v3";
export const EVENTS_CHANGE_EVENT = "goodtogether-events-change";

export interface UpdateEventPatch {
  title: string;
  description: string;
  eventType: EventType;
  thumbnailUrl: string;
  location: string;
  eventDate: string;
}

function offsetIsoDate(daysFromToday: number): string {
  return startOfDay(addDays(new Date(), daysFromToday)).toISOString();
}

function pastIsoDate(daysAgo: number): string {
  return startOfDay(subDays(new Date(), daysAgo)).toISOString();
}

function buildSeedEvents(): CommunityEvent[] {
  const nowIso = new Date().toISOString();
  return [
    {
      id: "evt-winter-mirpur-10",
      title: "Winter Clothes Distribution – Mirpur 10, Dhaka",
      description:
        "Join our neighborhood volunteers to sort and distribute clean jackets, shawls, and children's winter sweaters to low-income families around Mirpur 10 Circle.",
      eventType: "Donation",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=80",
      location: "Mirpur 10, Dhaka",
      eventDate: offsetIsoDate(2),
      creatorEmail: "ibrahim@goodtogether.org",
      creatorName: "Ibrahim Khalil",
      creatorPhotoURL:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80",
      createdAt: nowIso,
      participantsCount: 46,
    },
    {
      id: "evt-blanket-mohammadpur",
      title: "Blanket Distribution for the Needy – Mohammadpur, Dhaka",
      description:
        "An evening community outreach delivering warm blankets and thermal kits to unhoused residents and elderly neighbors near Mohammadpur Town Hall.",
      eventType: "Donation",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80",
      location: "Mohammadpur, Dhaka",
      eventDate: offsetIsoDate(4),
      creatorEmail: "community@goodtogether.org",
      creatorName: "GoodTogether Relief Desk",
      creatorPhotoURL: "",
      createdAt: nowIso,
      participantsCount: 58,
    },
    {
      id: "evt-dhanmondi-cleanup",
      title: "Dhanmondi Lake Morning Cleanup Drive",
      description:
        "Help restore the lakeside walkways and green banks of Dhanmondi Lake. Gloves, biodegradable waste bags, and refreshments are provided for every volunteer.",
      eventType: "Cleanup",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?auto=format&fit=crop&w=1200&q=80",
      location: "Dhanmondi, Dhaka",
      eventDate: offsetIsoDate(6),
      creatorEmail: "greendhaka@goodtogether.org",
      creatorName: "Green Dhaka Collective",
      creatorPhotoURL: "",
      createdAt: nowIso,
      participantsCount: 64,
    },
    {
      id: "evt-uttara-plantation",
      title: "Uttara Sector 7 Urban Tree Plantation",
      description:
        "Planting 300 native shade and fruit saplings along community parks and school roads in Uttara Sector 7 with neighborhood youth and families.",
      eventType: "Plantation",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80",
      location: "Uttara, Dhaka",
      eventDate: offsetIsoDate(8),
      creatorEmail: "ibrahim@goodtogether.org",
      creatorName: "Ibrahim Khalil",
      creatorPhotoURL:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80",
      createdAt: nowIso,
      participantsCount: 39,
    },
    {
      id: "evt-old-dhaka-food",
      title: "Old Dhaka Weekend Hot Meal Food Drive",
      description:
        "Preparing and serving nutritious hot meal packs for daily-wage workers and families near Sadarghat and Lalbagh with food-safety certified volunteers.",
      eventType: "Food Drive",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1593113646773-028c64a8f1b8?auto=format&fit=crop&w=1200&q=80",
      location: "Lalbagh, Old Dhaka",
      eventDate: offsetIsoDate(11),
      creatorEmail: "care@goodtogether.org",
      creatorName: "Dhaka Care Network",
      creatorPhotoURL: "",
      createdAt: nowIso,
      participantsCount: 51,
    },
    {
      id: "evt-banani-education",
      title: "Weekend School Kit & Reading Camp",
      description:
        "Distributing notebooks, pencils, and storybooks while running an interactive reading afternoon for primary school students in Korail & Banani.",
      eventType: "Education",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=80",
      location: "Banani, Dhaka",
      eventDate: offsetIsoDate(14),
      creatorEmail: "learn@goodtogether.org",
      creatorName: "Bright Steps Youth",
      creatorPhotoURL: "",
      createdAt: nowIso,
      participantsCount: 29,
    },
    {
      id: "evt-ramna-health-camp",
      title: "Free Blood Pressure & Primary Health Camp",
      description:
        "Volunteer doctors and nursing students offer free blood pressure checks, diabetes screenings, and essential medicine guidance for senior citizens.",
      eventType: "Healthcare",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=80",
      location: "Ramna Park Gate, Dhaka",
      eventDate: offsetIsoDate(17),
      creatorEmail: "health@goodtogether.org",
      creatorName: "CarePulse Volunteers",
      creatorPhotoURL: "",
      createdAt: nowIso,
      participantsCount: 73,
    },
    {
      id: "evt-chattogram-beach-cleanup",
      title: "Patenga Coastline Plastic-Free Cleanup",
      description:
        "A coordinated coastal cleanup collecting single-use plastics along Patenga beach, followed by recycling sorting with local student eco-clubs.",
      eventType: "Cleanup",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1621451537084-482c73073a0f?auto=format&fit=crop&w=1200&q=80",
      location: "Chattogram",
      eventDate: offsetIsoDate(21),
      creatorEmail: "coast@goodtogether.org",
      creatorName: "Bay Guardians BD",
      creatorPhotoURL: "",
      createdAt: nowIso,
      participantsCount: 84,
    },
    {
      id: "evt-hatirjheel-plantation",
      title: "Hatirjheel Waterfront Pollinator & Tree Drive",
      description:
        "Planting native flowering shrubs and shade trees along pedestrian corridors around Hatirjheel to cool walkways and restore urban biodiversity.",
      eventType: "Plantation",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=1200&q=80",
      location: "Hatirjheel, Dhaka",
      eventDate: offsetIsoDate(26),
      creatorEmail: "greendhaka@goodtogether.org",
      creatorName: "Green Dhaka Collective",
      creatorPhotoURL: "",
      createdAt: nowIso,
      participantsCount: 33,
    },
    {
      id: "evt-sylhet-grocery-packs",
      title: "Monthly Family Grocery & Ration Pack Drive",
      description:
        "Packing and delivering two-week staple food baskets—rice, lentils, cooking oil, and dates—to single-parent and elderly households in Sylhet.",
      eventType: "Food Drive",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=80",
      location: "Zindabazar, Sylhet",
      eventDate: offsetIsoDate(31),
      creatorEmail: "care@goodtogether.org",
      creatorName: "Sylhet Kindness Circle",
      creatorPhotoURL: "",
      createdAt: nowIso,
      participantsCount: 41,
    },
    {
      id: "evt-mirpur-blood-donation",
      title: "Community Voluntary Blood Donation Drive",
      description:
        "Partnering with licensed hospital blood banks to safely collect voluntary blood donations for thalassemia patients and emergency care wards.",
      eventType: "Healthcare",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1615461066841-6116e61058f4?auto=format&fit=crop&w=1200&q=80",
      location: "Mirpur 10, Dhaka",
      eventDate: offsetIsoDate(38),
      creatorEmail: "health@goodtogether.org",
      creatorName: "CarePulse Volunteers",
      creatorPhotoURL: "",
      createdAt: nowIso,
      participantsCount: 67,
    },
    {
      id: "evt-rajshahi-digital-literacy",
      title: "Youth Digital Skills & Career Mentorship Day",
      description:
        "Hands-on workshop teaching resume writing, basic spreadsheets, and safe online skills to high-school and college students from underserved communities.",
      eventType: "Education",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80",
      location: "Shaheb Bazar, Rajshahi",
      eventDate: offsetIsoDate(45),
      creatorEmail: "learn@goodtogether.org",
      creatorName: "Bright Steps Youth",
      creatorPhotoURL: "",
      createdAt: nowIso,
      participantsCount: 24,
    },
    {
      id: "evt-past-archive-sample",
      title: "Autumn Park Cleanup (Completed Archive)",
      description:
        "Past-dated community cleanup archived for record-keeping; excluded automatically from Upcoming Events.",
      eventType: "Cleanup",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?auto=format&fit=crop&w=1200&q=80",
      location: "Gulshan, Dhaka",
      eventDate: pastIsoDate(5),
      creatorEmail: "community@goodtogether.org",
      creatorName: "GoodTogether Relief Desk",
      creatorPhotoURL: "",
      createdAt: nowIso,
      participantsCount: 35,
    },
  ];
}

let cachedRaw: string | null | undefined = undefined;
let cachedEvents: CommunityEvent[] = [];

function initializeStoreIfNeeded(): CommunityEvent[] {
  const seeds = buildSeedEvents();
  const seedIds = new Set(seeds.map((item) => item.id));

  // Preserve any user-created custom events from previous local versions.
  const migratedCustomEvents: CommunityEvent[] = [];
  const seenCustomIds = new Set<string>();

  for (const legacyKey of LEGACY_KEYS) {
    try {
      const legacyRaw = window.localStorage.getItem(legacyKey);
      if (!legacyRaw) continue;
      const parsed = JSON.parse(legacyRaw) as CommunityEvent[];
      if (!Array.isArray(parsed)) continue;
      for (const item of parsed) {
        if (item?.id && !seedIds.has(item.id) && !seenCustomIds.has(item.id)) {
          seenCustomIds.add(item.id);
          migratedCustomEvents.push(item);
        }
      }
    } catch {
      // Ignore malformed legacy entries.
    }
  }

  const merged = [...migratedCustomEvents, ...seeds];
  const serialized = JSON.stringify(merged);
  try {
    window.localStorage.setItem(EVENTS_STORAGE_KEY, serialized);
  } catch {
    // Ignore quota errors.
  }
  cachedRaw = serialized;
  cachedEvents = merged;
  return merged;
}

function readStoredEvents(): CommunityEvent[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(EVENTS_STORAGE_KEY);
    if (!raw) {
      return initializeStoreIfNeeded();
    }
    if (raw === cachedRaw) return cachedEvents;
    cachedRaw = raw;
    const parsed = JSON.parse(raw) as CommunityEvent[];
    cachedEvents = Array.isArray(parsed) ? parsed : initializeStoreIfNeeded();
    return cachedEvents;
  } catch {
    return initializeStoreIfNeeded();
  }
}

function writeStoredEvents(events: CommunityEvent[]): void {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(events);
    window.localStorage.setItem(EVENTS_STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedEvents = events;
    window.dispatchEvent(new Event(EVENTS_CHANGE_EVENT));
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

export function subscribeToEvents(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handleStorage = (event: StorageEvent) => {
    if (!event.key || event.key === EVENTS_STORAGE_KEY) {
      callback();
    }
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(EVENTS_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(EVENTS_CHANGE_EVENT, callback);
  };
}

export function getAllEventsSnapshot(): CommunityEvent[] {
  return readStoredEvents();
}

export function filterUpcomingEvents(
  events: readonly CommunityEvent[],
  limit?: number,
): CommunityEvent[] {
  const todayStart = startOfDay(new Date());
  const upcoming = events
    .filter((item) => !isBefore(startOfDay(new Date(item.eventDate)), todayStart))
    .sort(
      (a, b) =>
        new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime(),
    );

  return typeof limit === "number" ? upcoming.slice(0, limit) : upcoming;
}

export function filterEventsByCreator(
  events: readonly CommunityEvent[],
  creatorEmail: string,
): CommunityEvent[] {
  const normalized = creatorEmail.trim().toLowerCase();
  if (!normalized) return [];
  return events
    .filter((item) => item.creatorEmail.trim().toLowerCase() === normalized)
    .sort(
      (a, b) =>
        new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime(),
    );
}

export function getUpcomingEvents(limit?: number): CommunityEvent[] {
  return filterUpcomingEvents(readStoredEvents(), limit);
}

export function createLocalEvent(input: CreateEventInput): CommunityEvent {
  const current = readStoredEvents();
  const newEvent: CommunityEvent = {
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: input.title,
    description: input.description,
    eventType: input.eventType,
    thumbnailUrl: input.thumbnailUrl,
    location: input.location,
    eventDate: input.eventDate,
    creatorEmail: input.creatorEmail,
    creatorName: input.creatorName,
    creatorPhotoURL: input.creatorPhotoURL,
    createdAt: new Date().toISOString(),
    participantsCount: 1,
  };

  writeStoredEvents([newEvent, ...current]);
  return newEvent;
}

export function updateLocalEvent(
  eventId: string,
  requesterEmail: string,
  patch: UpdateEventPatch,
): { ok: true; event: CommunityEvent } | { ok: false; error: string } {
  const current = readStoredEvents();
  const targetIndex = current.findIndex((item) => item.id === eventId);

  if (targetIndex === -1) {
    return { ok: false, error: "Event could not be found." };
  }

  const existing = current[targetIndex];
  if (
    existing.creatorEmail.trim().toLowerCase() !==
    requesterEmail.trim().toLowerCase()
  ) {
    return {
      ok: false,
      error: "You can only update events that you created.",
    };
  }

  const updated: CommunityEvent = {
    ...existing,
    title: patch.title,
    description: patch.description,
    eventType: patch.eventType,
    thumbnailUrl: patch.thumbnailUrl,
    location: patch.location,
    eventDate: patch.eventDate,
  };

  const next = [...current];
  next[targetIndex] = updated;
  writeStoredEvents(next);
  return { ok: true, event: updated };
}

export function deleteLocalEvent(
  eventId: string,
  requesterEmail: string,
): { ok: true } | { ok: false; error: string } {
  const current = readStoredEvents();
  const existing = current.find((item) => item.id === eventId);

  if (!existing) {
    return { ok: false, error: "Event could not be found." };
  }

  if (
    existing.creatorEmail.trim().toLowerCase() !==
    requesterEmail.trim().toLowerCase()
  ) {
    return {
      ok: false,
      error: "You can only delete events that you created.",
    };
  }

  writeStoredEvents(current.filter((item) => item.id !== eventId));
  return { ok: true };
}
