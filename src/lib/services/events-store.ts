import { addDays, isBefore, startOfDay, subDays } from "date-fns";
import type { EventType } from "@/config/events";
import { getFileUrl } from "@/lib/files";
import {
  fetchRemoteEventById,
  fetchRemoteEvents,
} from "@/lib/services/events-api";
import type {
  CommunityEvent,
  CreateEventInput,
  JoinedEventItem,
  JoinedEventRecord,
  JoinEventInput,
} from "@/types/event";

const EVENTS_STORAGE_KEY = "goodtogether_events_v6";
export const EVENTS_CHANGE_EVENT = "goodtogether-events-change";

const JOINED_EVENTS_STORAGE_KEY = "goodtogether_joined_events_v1";
export const JOINED_EVENTS_CHANGE_EVENT = "goodtogether-joined-events-change";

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
      thumbnailUrl: getFileUrl("image", "mirpur-winter-clothes.jpg", "events"),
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
      thumbnailUrl: getFileUrl(
        "image",
        "mohammadpur-blanket-drive.jpg",
        "events",
      ),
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
      thumbnailUrl: getFileUrl(
        "image",
        "dhanmondi-lake-cleanup.jpg",
        "events",
      ),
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
      thumbnailUrl: getFileUrl(
        "image",
        "uttara-tree-plantation.jpg",
        "events",
      ),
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
      thumbnailUrl: getFileUrl("image", "old-dhaka-food-drive.jpg", "events"),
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
        "https://images.unsplash.com/photo-1610500796385-3ffc1ae2f046?auto=format&fit=crop&w=1200&q=80",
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
        "https://images.unsplash.com/photo-1652149590088-da9561a259a0?auto=format&fit=crop&w=1200&q=80",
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
        "https://images.unsplash.com/photo-1751646312130-d6be98d867bf?auto=format&fit=crop&w=1200&q=80",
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
      thumbnailUrl: getFileUrl("image", "sylhet-grocery-drive.jpg", "events"),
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
      title: "Gulshan Lakefront Autumn Cleanup Drive",
      description:
        "Neighbors, youth clubs, and local park stewards came together to clear 42 bags of plastic waste and restore walking trails along Gulshan Lake.",
      eventType: "Cleanup",
      thumbnailUrl: getFileUrl(
        "image",
        "gulshan-lakefront-cleanup.jpg",
        "gallery",
      ),
      location: "Gulshan, Dhaka",
      eventDate: pastIsoDate(5),
      creatorEmail: "community@goodtogether.org",
      creatorName: "GoodTogether Relief Desk",
      creatorPhotoURL: "",
      createdAt: nowIso,
      participantsCount: 68,
    },
    {
      id: "evt-past-barishal-eye-camp",
      title: "Free Senior Eye Checkup & Reading Glasses Camp",
      description:
        "Volunteer optometrists and nursing students provided free vision screenings and distributed 180 pairs of reading spectacles to elderly residents.",
      eventType: "Healthcare",
      thumbnailUrl: getFileUrl("image", "barishal-eye-camp.jpg", "gallery"),
      location: "Sadar Road, Barishal",
      eventDate: pastIsoDate(11),
      creatorEmail: "health@goodtogether.org",
      creatorName: "CarePulse Volunteers",
      creatorPhotoURL: "",
      createdAt: nowIso,
      participantsCount: 86,
    },
    {
      id: "evt-past-savar-sapling-belt",
      title: "Savar 500-Sapling Green Corridor Plantation",
      description:
        "Planted native mahogany, neem, and fruit saplings along school roads and community playgrounds with neighborhood families and college eco-clubs.",
      eventType: "Plantation",
      thumbnailUrl: getFileUrl(
        "image",
        "savar-sapling-plantation.jpg",
        "gallery",
      ),
      location: "Savar, Dhaka",
      eventDate: pastIsoDate(19),
      creatorEmail: "greendhaka@goodtogether.org",
      creatorName: "Green Dhaka Collective",
      creatorPhotoURL: "",
      createdAt: nowIso,
      participantsCount: 78,
    },
    {
      id: "evt-past-khulna-book-fair",
      title: "Neighborhood Youth Library & Storybook Drive",
      description:
        "Collected and cataloged 1,200 Bangla and English storybooks to launch a free weekend reading corner for primary school students in Sonadanga.",
      eventType: "Education",
      thumbnailUrl: getFileUrl(
        "image",
        "khulna-storybook-library.jpg",
        "gallery",
      ),
      location: "Sonadanga, Khulna",
      eventDate: pastIsoDate(27),
      creatorEmail: "learn@goodtogether.org",
      creatorName: "Bright Steps Youth",
      creatorPhotoURL: "",
      createdAt: nowIso,
      participantsCount: 52,
    },
    {
      id: "evt-past-feni-relief-pack",
      title: "Emergency Flood Relief & Family Hygiene Kits",
      description:
        "Coordinated volunteer dispatch of dry food packs, clean drinking water tablets, and essential household kits to flood-affected families across Feni.",
      eventType: "Donation",
      thumbnailUrl: getFileUrl("image", "feni-flood-relief.jpg", "gallery"),
      location: "Feni & Cumilla Corridor",
      eventDate: pastIsoDate(36),
      creatorEmail: "ibrahim@goodtogether.org",
      creatorName: "Ibrahim Khalil",
      creatorPhotoURL:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80",
      createdAt: nowIso,
      participantsCount: 112,
    },
    {
      id: "evt-past-mirpur-evening-meals",
      title: "Mirpur 11 Community Hot Meal & Nutrition Drive",
      description:
        "Volunteers cooked, packed, and served 600 warm nutritious dinner boxes for daily-wage workers and hospital attendants near Mirpur 11.",
      eventType: "Food Drive",
      thumbnailUrl: getFileUrl("image", "mirpur-hot-meals.jpg", "gallery"),
      location: "Mirpur 11, Dhaka",
      eventDate: pastIsoDate(48),
      creatorEmail: "care@goodtogether.org",
      creatorName: "Dhaka Care Network",
      creatorPhotoURL: "",
      createdAt: nowIso,
      participantsCount: 94,
    },
  ];
}

const EMPTY_EVENTS: CommunityEvent[] = [];
let cachedRaw: string | null | undefined = undefined;
let cachedEvents: CommunityEvent[] = EMPTY_EVENTS;

function initializeStoreIfNeeded(): CommunityEvent[] {
  const seeds = buildSeedEvents();
  const serialized = JSON.stringify(seeds);
  try {
    window.localStorage.setItem(EVENTS_STORAGE_KEY, serialized);
  } catch {
    // Ignore quota errors.
  }
  cachedRaw = serialized;
  cachedEvents = seeds;
  return seeds;
}

function readStoredEvents(): CommunityEvent[] {
  if (typeof window === "undefined") return EMPTY_EVENTS;
  try {
    const raw = window.localStorage.getItem(EVENTS_STORAGE_KEY);
    if (!raw) {
      return cachedEvents.length > 0 ? cachedEvents : initializeStoreIfNeeded();
    }
    if (raw === cachedRaw) return cachedEvents;
    cachedRaw = raw;
    const parsed = JSON.parse(raw) as CommunityEvent[];
    cachedEvents = Array.isArray(parsed) ? parsed : initializeStoreIfNeeded();
    return cachedEvents;
  } catch {
    return cachedEvents.length > 0 ? cachedEvents : initializeStoreIfNeeded();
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

let backendSyncPromise: Promise<void> | null = null;
let hasSyncedBackend = false;

export function upsertSyncedEvent(event: CommunityEvent): void {
  if (typeof window === "undefined") return;
  const current = readStoredEvents();
  const existingIndex = current.findIndex((item) => item.id === event.id);
  const next =
    existingIndex >= 0
      ? current.map((item, idx) => (idx === existingIndex ? event : item))
      : [event, ...current];
  writeStoredEvents(next);
}

function mergeRemoteEvents(remoteEvents: readonly CommunityEvent[]): void {
  if (typeof window === "undefined" || remoteEvents.length === 0) return;

  const current = readStoredEvents();
  const currentById = new Map(current.map((item) => [item.id, item]));
  const remoteIds = new Set<string>();

  const mergedRemote: CommunityEvent[] = [];
  for (const remote of remoteEvents) {
    if (remoteIds.has(remote.id)) continue;
    remoteIds.add(remote.id);
    const localMatch = currentById.get(remote.id);
    mergedRemote.push(
      localMatch
        ? {
            ...remote,
            participantsCount: Math.max(
              remote.participantsCount,
              localMatch.participantsCount,
            ),
          }
        : remote,
    );
  }

  const remainingLocal = current.filter((item) => !remoteIds.has(item.id));
  const merged = [...mergedRemote, ...remainingLocal];
  const serialized = JSON.stringify(merged);
  if (serialized === cachedRaw) return;
  writeStoredEvents(merged);
}

export async function refreshBackendEvents(): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    const remoteEvents = await fetchRemoteEvents();
    hasSyncedBackend = true;
    mergeRemoteEvents(remoteEvents);
  } catch {
    // Keep locally cached events if backend is temporarily unreachable.
  }
}

export function ensureBackendEventsSynced(): Promise<void> {
  if (typeof window === "undefined" || hasSyncedBackend) {
    return Promise.resolve();
  }
  if (!backendSyncPromise) {
    backendSyncPromise = refreshBackendEvents().finally(() => {
      backendSyncPromise = null;
    });
  }
  return backendSyncPromise;
}

export async function syncSingleRemoteEvent(
  eventId: string,
): Promise<CommunityEvent | null> {
  if (typeof window === "undefined" || !eventId.trim()) return null;
  try {
    const remote = await fetchRemoteEventById(eventId);
    if (remote) {
      upsertSyncedEvent(remote);
    }
    return remote;
  } catch {
    return null;
  }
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

export function filterPastEvents(
  events: readonly CommunityEvent[],
  limit?: number,
): CommunityEvent[] {
  const todayStart = startOfDay(new Date());
  const past = events
    .filter((item) => isBefore(startOfDay(new Date(item.eventDate)), todayStart))
    .sort(
      (a, b) =>
        new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime(),
    );

  return typeof limit === "number" ? past.slice(0, limit) : past;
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

  // Remove any local join records referencing the deleted event.
  const currentJoins = readStoredJoinedEvents();
  const nextJoins = currentJoins.filter((record) => record.eventId !== eventId);
  if (nextJoins.length !== currentJoins.length) {
    writeStoredJoinedEvents(nextJoins);
  }

  return { ok: true };
}

// ---------------------------------------------------------------------------
// Joined Events Store (Local preview persistence until backend API integration)
// ---------------------------------------------------------------------------

const EMPTY_JOINED_RECORDS: JoinedEventRecord[] = [];
let cachedJoinedRaw: string | null | undefined = undefined;
let cachedJoinedRecords: JoinedEventRecord[] = EMPTY_JOINED_RECORDS;

function readStoredJoinedEvents(): JoinedEventRecord[] {
  if (typeof window === "undefined") return EMPTY_JOINED_RECORDS;
  try {
    const raw = window.localStorage.getItem(JOINED_EVENTS_STORAGE_KEY);
    if (raw === cachedJoinedRaw) return cachedJoinedRecords;
    cachedJoinedRaw = raw;
    if (!raw) {
      cachedJoinedRecords = EMPTY_JOINED_RECORDS;
      return cachedJoinedRecords;
    }
    const parsed = JSON.parse(raw) as JoinedEventRecord[];
    cachedJoinedRecords = Array.isArray(parsed)
      ? parsed
      : EMPTY_JOINED_RECORDS;
    return cachedJoinedRecords;
  } catch {
    cachedJoinedRaw = null;
    cachedJoinedRecords = EMPTY_JOINED_RECORDS;
    return cachedJoinedRecords;
  }
}

function writeStoredJoinedEvents(records: JoinedEventRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(records);
    window.localStorage.setItem(JOINED_EVENTS_STORAGE_KEY, serialized);
    cachedJoinedRaw = serialized;
    cachedJoinedRecords = records;
    window.dispatchEvent(new Event(JOINED_EVENTS_CHANGE_EVENT));
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

export function subscribeToJoinedEvents(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handleStorage = (event: StorageEvent) => {
    if (!event.key || event.key === JOINED_EVENTS_STORAGE_KEY) {
      callback();
    }
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(JOINED_EVENTS_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(JOINED_EVENTS_CHANGE_EVENT, callback);
  };
}

export function getJoinedEventsSnapshot(): JoinedEventRecord[] {
  return readStoredJoinedEvents();
}

export function findEventById(
  events: readonly CommunityEvent[],
  eventId: string,
): CommunityEvent | null {
  return events.find((item) => item.id === eventId) ?? null;
}

export function findUserJoinRecord(
  records: readonly JoinedEventRecord[],
  eventId: string,
  userEmail?: string | null,
): JoinedEventRecord | null {
  const normalized = userEmail?.trim().toLowerCase();
  if (!normalized) return null;
  return (
    records.find(
      (record) =>
        record.eventId === eventId &&
        record.userEmail.trim().toLowerCase() === normalized,
    ) ?? null
  );
}

export function filterJoinRecordsByEvent(
  records: readonly JoinedEventRecord[],
  eventId: string,
): JoinedEventRecord[] {
  return records
    .filter((record) => record.eventId === eventId)
    .sort(
      (a, b) =>
        new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime(),
    );
}

export function filterJoinedEventsByUser(
  events: readonly CommunityEvent[],
  records: readonly JoinedEventRecord[],
  userEmail?: string | null,
): JoinedEventItem[] {
  const normalized = userEmail?.trim().toLowerCase();
  if (!normalized) return [];

  const eventsById = new Map<string, CommunityEvent>();
  for (const item of events) {
    eventsById.set(item.id, item);
  }

  const matched: JoinedEventItem[] = [];
  for (const record of records) {
    if (record.userEmail.trim().toLowerCase() !== normalized) continue;
    const event = eventsById.get(record.eventId);
    if (!event) continue;
    matched.push({ record, event });
  }

  // Default order: soonest event date first.
  return matched.sort(
    (a, b) =>
      new Date(a.event.eventDate).getTime() -
      new Date(b.event.eventDate).getTime(),
  );
}

export function joinLocalEvent(
  input: JoinEventInput,
):
  | { ok: true; record: JoinedEventRecord; event: CommunityEvent }
  | { ok: false; error: string } {
  const normalizedEmail = input.userEmail.trim().toLowerCase();
  if (!normalizedEmail) {
    return { ok: false, error: "Please sign in to join this event." };
  }

  const events = readStoredEvents();
  const targetIndex = events.findIndex((item) => item.id === input.eventId);
  if (targetIndex === -1) {
    return { ok: false, error: "This event could not be found." };
  }

  const targetEvent = events[targetIndex];
  const todayStart = startOfDay(new Date());
  if (isBefore(startOfDay(new Date(targetEvent.eventDate)), todayStart)) {
    return {
      ok: false,
      error: "Registration is closed because this event has already passed.",
    };
  }

  const joins = readStoredJoinedEvents();
  const alreadyJoined = findUserJoinRecord(joins, input.eventId, normalizedEmail);
  if (alreadyJoined) {
    return { ok: false, error: "You have already joined this event." };
  }

  const newRecord: JoinedEventRecord = {
    id: `join-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    eventId: input.eventId,
    userEmail: normalizedEmail,
    userName: input.userName.trim() || "Community Volunteer",
    userPhotoURL: input.userPhotoURL,
    role: input.role ?? "Volunteer",
    joinedAt: new Date().toISOString(),
  };

  const updatedEvent: CommunityEvent = {
    ...targetEvent,
    participantsCount: targetEvent.participantsCount + 1,
  };

  const nextEvents = [...events];
  nextEvents[targetIndex] = updatedEvent;

  writeStoredJoinedEvents([newRecord, ...joins]);
  writeStoredEvents(nextEvents);

  return { ok: true, record: newRecord, event: updatedEvent };
}

export function leaveLocalEvent(
  eventId: string,
  userEmail: string,
): { ok: true; event: CommunityEvent } | { ok: false; error: string } {
  const normalizedEmail = userEmail.trim().toLowerCase();
  if (!normalizedEmail) {
    return { ok: false, error: "Please sign in to update your participation." };
  }

  const joins = readStoredJoinedEvents();
  const existingRecord = findUserJoinRecord(joins, eventId, normalizedEmail);
  if (!existingRecord) {
    return { ok: false, error: "You have not joined this event." };
  }

  const events = readStoredEvents();
  const targetIndex = events.findIndex((item) => item.id === eventId);
  if (targetIndex === -1) {
    return { ok: false, error: "This event could not be found." };
  }

  const targetEvent = events[targetIndex];
  const updatedEvent: CommunityEvent = {
    ...targetEvent,
    participantsCount: Math.max(0, targetEvent.participantsCount - 1),
  };

  const nextEvents = [...events];
  nextEvents[targetIndex] = updatedEvent;

  writeStoredJoinedEvents(
    joins.filter((record) => record.id !== existingRecord.id),
  );
  writeStoredEvents(nextEvents);

  return { ok: true, event: updatedEvent };
}

/**
 * Syncs updated profile name/photo across locally stored created events
 * and joined participation records for the signed-in user.
 */
export function syncUserProfileInEventsStore(
  userEmail: string,
  profile: { name: string; photoURL: string },
): void {
  const normalized = userEmail.trim().toLowerCase();
  if (!normalized) return;

  const events = readStoredEvents();
  let eventsChanged = false;
  const nextEvents = events.map((item) => {
    if (item.creatorEmail.trim().toLowerCase() !== normalized) return item;
    if (
      item.creatorName === profile.name &&
      item.creatorPhotoURL === profile.photoURL
    ) {
      return item;
    }
    eventsChanged = true;
    return {
      ...item,
      creatorName: profile.name,
      creatorPhotoURL: profile.photoURL,
    };
  });
  if (eventsChanged) {
    writeStoredEvents(nextEvents);
  }

  const joins = readStoredJoinedEvents();
  let joinsChanged = false;
  const nextJoins = joins.map((record) => {
    if (record.userEmail.trim().toLowerCase() !== normalized) return record;
    if (
      record.userName === profile.name &&
      record.userPhotoURL === profile.photoURL
    ) {
      return record;
    }
    joinsChanged = true;
    return {
      ...record,
      userName: profile.name,
      userPhotoURL: profile.photoURL,
    };
  });
  if (joinsChanged) {
    writeStoredJoinedEvents(nextJoins);
  }
}
