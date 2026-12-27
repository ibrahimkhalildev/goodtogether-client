import { addDays, isBefore, startOfDay } from "date-fns";
import type { CommunityEvent, CreateEventInput } from "@/types/event";

const EVENTS_STORAGE_KEY = "goodtogether_events_v1";
export const EVENTS_CHANGE_EVENT = "goodtogether-events-change";

function futureIsoDate(daysFromToday: number): string {
  return startOfDay(addDays(new Date(), daysFromToday)).toISOString();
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
      location: "Mirpur 10 Circle Community Ground, Dhaka",
      eventDate: futureIsoDate(3),
      creatorEmail: "community@goodtogether.org",
      creatorName: "GoodTogether Relief Desk",
      creatorPhotoURL: "",
      createdAt: nowIso,
      participantsCount: 28,
    },
    {
      id: "evt-blanket-mohammadpur",
      title: "Blanket Distribution for the Needy – Mohammadpur, Dhaka",
      description:
        "An evening community outreach delivering warm blankets and thermal kits to unhoused residents and elderly neighbors near Mohammadpur Town Hall.",
      eventType: "Donation",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80",
      location: "Mohammadpur Town Hall, Dhaka",
      eventDate: futureIsoDate(6),
      creatorEmail: "community@goodtogether.org",
      creatorName: "GoodTogether Relief Desk",
      creatorPhotoURL: "",
      createdAt: nowIso,
      participantsCount: 34,
    },
    {
      id: "evt-dhanmondi-cleanup",
      title: "Dhanmondi Lake Morning Cleanup Drive",
      description:
        "Help restore the lakeside walkways and green banks of Dhanmondi Lake. Gloves, biodegradable waste bags, and refreshments are provided for every volunteer.",
      eventType: "Cleanup",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?auto=format&fit=crop&w=1200&q=80",
      location: "Rabindra Sarobar, Dhanmondi, Dhaka",
      eventDate: futureIsoDate(9),
      creatorEmail: "community@goodtogether.org",
      creatorName: "Green Dhaka Collective",
      creatorPhotoURL: "",
      createdAt: nowIso,
      participantsCount: 42,
    },
    {
      id: "evt-uttara-plantation",
      title: "Uttara Sector 7 Urban Tree Plantation",
      description:
        "Planting 300 native shade and fruit saplings along community parks and school roads in Uttara Sector 7 with neighborhood youth and families.",
      eventType: "Plantation",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80",
      location: "Sector 7 Park, Uttara, Dhaka",
      eventDate: futureIsoDate(13),
      creatorEmail: "community@goodtogether.org",
      creatorName: "Green Dhaka Collective",
      creatorPhotoURL: "",
      createdAt: nowIso,
      participantsCount: 19,
    },
    {
      id: "evt-old-dhaka-food",
      title: "Old Dhaka Weekend Community Food Drive",
      description:
        "Preparing and serving nutritious hot meal packs for daily-wage workers and families near Sadarghat and Lalbagh with food-safety certified volunteers.",
      eventType: "Food Drive",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1593113646773-028c64a8f1b8?auto=format&fit=crop&w=1200&q=80",
      location: "Lalbagh Community Center, Dhaka",
      eventDate: futureIsoDate(18),
      creatorEmail: "community@goodtogether.org",
      creatorName: "Dhaka Care Network",
      creatorPhotoURL: "",
      createdAt: nowIso,
      participantsCount: 25,
    },
    {
      id: "evt-banani-education",
      title: "Weekend School Kit & Reading Camp",
      description:
        "Distributing notebooks, pencils, and storybooks while running an interactive reading afternoon for primary school students in Korail & Banani.",
      eventType: "Education",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=80",
      location: "Banani Road 11 Youth Hub, Dhaka",
      eventDate: futureIsoDate(22),
      creatorEmail: "community@goodtogether.org",
      creatorName: "Dhaka Care Network",
      creatorPhotoURL: "",
      createdAt: nowIso,
      participantsCount: 16,
    },
  ];
}

function readStoredEvents(): CommunityEvent[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(EVENTS_STORAGE_KEY);
    if (!raw) {
      const seeds = buildSeedEvents();
      window.localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(seeds));
      return seeds;
    }
    const parsed = JSON.parse(raw) as CommunityEvent[];
    return Array.isArray(parsed) ? parsed : buildSeedEvents();
  } catch {
    return buildSeedEvents();
  }
}

function writeStoredEvents(events: CommunityEvent[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(events));
    window.dispatchEvent(new Event(EVENTS_CHANGE_EVENT));
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

export function getAllEvents(): CommunityEvent[] {
  return readStoredEvents();
}

export function getUpcomingEvents(limit?: number): CommunityEvent[] {
  const todayStart = startOfDay(new Date());
  const upcoming = readStoredEvents()
    .filter((item) => !isBefore(startOfDay(new Date(item.eventDate)), todayStart))
    .sort(
      (a, b) =>
        new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime(),
    );

  return typeof limit === "number" ? upcoming.slice(0, limit) : upcoming;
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
