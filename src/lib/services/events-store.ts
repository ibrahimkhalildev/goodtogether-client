import { isBefore, startOfDay } from "date-fns";
import {
  buildEventSlugMaps,
  parseEventRouteParam,
} from "@/lib/events/slug";
import {
  fetchRemoteEventById,
  fetchRemoteEventParticipants,
  fetchRemoteEvents,
  fetchRemoteJoinedEvents,
} from "@/lib/services/events-api";
import type {
  CommunityEvent,
  JoinedEventItem,
  JoinedEventRecord,
} from "@/types/event";

export const EVENTS_CHANGE_EVENT = "goodtogether-events-change";
export const EVENTS_MUTATION_EVENT = "goodtogether-events-mutation";
export const JOINED_EVENTS_CHANGE_EVENT = "goodtogether-joined-events-change";

const LEGACY_LOCAL_STORAGE_KEYS = [
  "goodtogether_events_v1",
  "goodtogether_events_v2",
  "goodtogether_events_v3",
  "goodtogether_events_v4",
  "goodtogether_events_v5",
  "goodtogether_events_v6",
  "goodtogether_joined_events_v1",
] as const;

export type EventsStoreStatus = "idle" | "loading" | "ready" | "error";

const EMPTY_EVENTS: CommunityEvent[] = [];
const EMPTY_JOINED_RECORDS: JoinedEventRecord[] = [];
const EMPTY_JOINED_ITEMS: JoinedEventItem[] = [];
const EMPTY_SLUG_MAP: ReadonlyMap<string, string> = new Map();

let cachedEvents: CommunityEvent[] = EMPTY_EVENTS;
let cachedEventSlugMap: ReadonlyMap<string, string> = EMPTY_SLUG_MAP;
let cachedSlugToEventIdMap: ReadonlyMap<string, string> = EMPTY_SLUG_MAP;
let storeStatus: EventsStoreStatus = "idle";
let backendSyncPromise: Promise<void> | null = null;
let hasCleanedLegacyStorage = false;

// MongoDB-backed in-memory caches for joined events (by user email) & rosters (by event ID)
const userJoinedCache = new Map<string, JoinedEventItem[]>();
const userJoinedStatus = new Map<string, EventsStoreStatus>();
const userJoinedSyncPromises = new Map<string, Promise<void>>();

const eventParticipantsCache = new Map<string, JoinedEventRecord[]>();
const eventParticipantsStatus = new Map<string, EventsStoreStatus>();
const eventParticipantsSyncPromises = new Map<string, Promise<void>>();

function cleanupLegacyLocalStorage(): void {
  if (typeof window === "undefined" || hasCleanedLegacyStorage) return;
  hasCleanedLegacyStorage = true;

  try {
    for (const key of LEGACY_LOCAL_STORAGE_KEYS) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

function normalizeEmail(email?: string | null): string {
  return email?.trim().toLowerCase() ?? "";
}

function notifyEventsChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(EVENTS_CHANGE_EVENT));
}

function notifyEventsMutated(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(EVENTS_MUTATION_EVENT));
}

function notifyJoinedEventsChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(JOINED_EVENTS_CHANGE_EVENT));
}

function setEventsState(
  nextEvents: CommunityEvent[],
  nextStatus?: EventsStoreStatus,
): void {
  cachedEvents = nextEvents.length > 0 ? nextEvents : EMPTY_EVENTS;
  if (cachedEvents.length > 0) {
    const { idToSlug, slugToId } = buildEventSlugMaps(cachedEvents);
    cachedEventSlugMap = idToSlug;
    cachedSlugToEventIdMap = slugToId;
  } else {
    cachedEventSlugMap = EMPTY_SLUG_MAP;
    cachedSlugToEventIdMap = EMPTY_SLUG_MAP;
  }
  if (nextStatus) {
    storeStatus = nextStatus;
  }
  notifyEventsChanged();
}

function sortJoinedItemsByDate(
  items: readonly JoinedEventItem[],
): JoinedEventItem[] {
  if (items.length === 0) return EMPTY_JOINED_ITEMS;
  return [...items].sort(
    (a, b) =>
      new Date(a.event.eventDate).getTime() -
      new Date(b.event.eventDate).getTime(),
  );
}

function sortParticipantsByJoinedAt(
  records: readonly JoinedEventRecord[],
): JoinedEventRecord[] {
  if (records.length === 0) return EMPTY_JOINED_RECORDS;
  return [...records].sort(
    (a, b) => new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime(),
  );
}

// ---------------------------------------------------------------------------
// Events Store (MongoDB-backed)
// ---------------------------------------------------------------------------

export function subscribeToEvents(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(EVENTS_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener(EVENTS_CHANGE_EVENT, callback);
  };
}

export function subscribeToEventMutations(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(EVENTS_MUTATION_EVENT, callback);
  return () => {
    window.removeEventListener(EVENTS_MUTATION_EVENT, callback);
  };
}

export function getAllEventsSnapshot(): CommunityEvent[] {
  return cachedEvents;
}

export function getEventSlugMapSnapshot(): ReadonlyMap<string, string> {
  return cachedEventSlugMap;
}

export function getEventsStatusSnapshot(): EventsStoreStatus {
  return storeStatus;
}

export function upsertSyncedEvent(event: CommunityEvent): void {
  if (typeof window === "undefined") return;
  cleanupLegacyLocalStorage();

  const existingIndex = cachedEvents.findIndex((item) => item.id === event.id);
  const next =
    existingIndex >= 0
      ? cachedEvents.map((item, idx) => (idx === existingIndex ? event : item))
      : [event, ...cachedEvents];

  setEventsState(next, storeStatus === "idle" ? "ready" : storeStatus);

  // Keep any cached joined items pointing at this event in sync with edited fields.
  let joinedChanged = false;
  for (const [email, items] of userJoinedCache.entries()) {
    if (!items.some((entry) => entry.event.id === event.id)) continue;
    const updatedItems = sortJoinedItemsByDate(
      items.map((entry) =>
        entry.event.id === event.id ? { ...entry, event } : entry,
      ),
    );
    userJoinedCache.set(email, updatedItems);
    joinedChanged = true;
  }
  if (joinedChanged) {
    notifyJoinedEventsChanged();
  }

  notifyEventsMutated();
}

export function removeSyncedEvent(eventId: string): void {
  if (typeof window === "undefined") return;
  cleanupLegacyLocalStorage();

  const nextEvents = cachedEvents.filter((item) => item.id !== eventId);
  if (nextEvents.length !== cachedEvents.length) {
    setEventsState(nextEvents);
  }

  let joinedChanged = false;
  for (const [email, items] of userJoinedCache.entries()) {
    const filtered = items.filter((entry) => entry.event.id !== eventId);
    if (filtered.length !== items.length) {
      userJoinedCache.set(
        email,
        filtered.length > 0 ? filtered : EMPTY_JOINED_ITEMS,
      );
      joinedChanged = true;
    }
  }
  if (eventParticipantsCache.delete(eventId)) {
    eventParticipantsStatus.delete(eventId);
    joinedChanged = true;
  }
  if (joinedChanged) {
    notifyJoinedEventsChanged();
  }

  notifyEventsMutated();
}

export async function refreshBackendEvents(): Promise<void> {
  if (typeof window === "undefined") return;
  cleanupLegacyLocalStorage();

  if (storeStatus === "idle") {
    storeStatus = "loading";
    notifyEventsChanged();
  }

  try {
    const remoteEvents = await fetchRemoteEvents();
    setEventsState(remoteEvents, "ready");
  } catch {
    storeStatus = "error";
    notifyEventsChanged();
  }
}

export function ensureBackendEventsSynced(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.resolve();
  }
  cleanupLegacyLocalStorage();

  if (storeStatus === "ready") {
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
  cleanupLegacyLocalStorage();

  try {
    const remote = await fetchRemoteEventById(eventId);
    if (remote) {
      const existingIndex = cachedEvents.findIndex(
        (item) => item.id === remote.id,
      );
      const next =
        existingIndex >= 0
          ? cachedEvents.map((item, idx) =>
              idx === existingIndex ? remote : item,
            )
          : [remote, ...cachedEvents];
      setEventsState(next, storeStatus === "idle" ? "ready" : storeStatus);
      return remote;
    }
    return null;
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
  const normalized = normalizeEmail(creatorEmail);
  if (!normalized) return EMPTY_EVENTS;
  return events
    .filter((item) => normalizeEmail(item.creatorEmail) === normalized)
    .sort(
      (a, b) =>
        new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime(),
    );
}

export function findEventById(
  events: readonly CommunityEvent[],
  eventId: string,
): CommunityEvent | null {
  return events.find((item) => item.id === eventId) ?? null;
}

export function findEventByParam(
  events: readonly CommunityEvent[],
  rawParam: string,
): CommunityEvent | null {
  const parsed = parseEventRouteParam(rawParam);
  if (!parsed.raw) return null;

  if (parsed.legacyEventId) {
    const byLegacyId = events.find((item) => item.id === parsed.legacyEventId);
    if (byLegacyId) return byLegacyId;
  }

  const byExactId = events.find((item) => item.id === parsed.raw);
  if (byExactId) return byExactId;

  if (!parsed.normalizedSlug) return null;

  const slugToId =
    events === cachedEvents
      ? cachedSlugToEventIdMap
      : buildEventSlugMaps(events).slugToId;

  const matchedId = slugToId.get(parsed.normalizedSlug);
  if (matchedId) {
    return events.find((item) => item.id === matchedId) ?? null;
  }

  return null;
}

// ---------------------------------------------------------------------------
// Joined Events & Event Participants Store (MongoDB-backed)
// ---------------------------------------------------------------------------

export function subscribeToJoinedEvents(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(JOINED_EVENTS_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener(JOINED_EVENTS_CHANGE_EVENT, callback);
  };
}

export function getUserJoinedItemsSnapshot(
  userEmail?: string | null,
): JoinedEventItem[] {
  const normalized = normalizeEmail(userEmail);
  if (!normalized) return EMPTY_JOINED_ITEMS;
  return userJoinedCache.get(normalized) ?? EMPTY_JOINED_ITEMS;
}

export function getUserJoinedStatusSnapshot(
  userEmail?: string | null,
): EventsStoreStatus {
  const normalized = normalizeEmail(userEmail);
  if (!normalized) return "ready";
  return userJoinedStatus.get(normalized) ?? "idle";
}

export function getEventParticipantsSnapshot(
  eventId: string,
): JoinedEventRecord[] {
  const trimmed = eventId.trim();
  if (!trimmed) return EMPTY_JOINED_RECORDS;
  return eventParticipantsCache.get(trimmed) ?? EMPTY_JOINED_RECORDS;
}

export function getEventParticipantsStatusSnapshot(
  eventId: string,
): EventsStoreStatus {
  const trimmed = eventId.trim();
  if (!trimmed) return "ready";
  return eventParticipantsStatus.get(trimmed) ?? "idle";
}

export async function refreshUserJoinedEvents(
  userEmail?: string | null,
): Promise<void> {
  if (typeof window === "undefined") return;
  cleanupLegacyLocalStorage();

  const normalized = normalizeEmail(userEmail);
  if (!normalized) return;

  const currentStatus = userJoinedStatus.get(normalized) ?? "idle";
  if (currentStatus === "idle") {
    userJoinedStatus.set(normalized, "loading");
    notifyJoinedEventsChanged();
  }

  try {
    const items = await fetchRemoteJoinedEvents(normalized);
    userJoinedCache.set(normalized, sortJoinedItemsByDate(items));
    userJoinedStatus.set(normalized, "ready");
    notifyJoinedEventsChanged();
  } catch {
    userJoinedStatus.set(normalized, "error");
    notifyJoinedEventsChanged();
  }
}

export function ensureUserJoinedEventsSynced(
  userEmail?: string | null,
): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  cleanupLegacyLocalStorage();

  const normalized = normalizeEmail(userEmail);
  if (!normalized) return Promise.resolve();

  if (userJoinedStatus.get(normalized) === "ready") {
    return Promise.resolve();
  }

  let promise = userJoinedSyncPromises.get(normalized);
  if (!promise) {
    promise = refreshUserJoinedEvents(normalized).finally(() => {
      userJoinedSyncPromises.delete(normalized);
    });
    userJoinedSyncPromises.set(normalized, promise);
  }
  return promise;
}

export async function refreshEventParticipants(
  eventId: string,
): Promise<void> {
  if (typeof window === "undefined") return;
  cleanupLegacyLocalStorage();

  const trimmed = eventId.trim();
  if (!trimmed) return;

  const currentStatus = eventParticipantsStatus.get(trimmed) ?? "idle";
  if (currentStatus === "idle") {
    eventParticipantsStatus.set(trimmed, "loading");
    notifyJoinedEventsChanged();
  }

  try {
    const participants = await fetchRemoteEventParticipants(trimmed);
    eventParticipantsCache.set(trimmed, sortParticipantsByJoinedAt(participants));
    eventParticipantsStatus.set(trimmed, "ready");
    notifyJoinedEventsChanged();
  } catch {
    eventParticipantsStatus.set(trimmed, "error");
    notifyJoinedEventsChanged();
  }
}

export function ensureEventParticipantsSynced(eventId: string): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  cleanupLegacyLocalStorage();

  const trimmed = eventId.trim();
  if (!trimmed) return Promise.resolve();

  if (eventParticipantsStatus.get(trimmed) === "ready") {
    return Promise.resolve();
  }

  let promise = eventParticipantsSyncPromises.get(trimmed);
  if (!promise) {
    promise = refreshEventParticipants(trimmed).finally(() => {
      eventParticipantsSyncPromises.delete(trimmed);
    });
    eventParticipantsSyncPromises.set(trimmed, promise);
  }
  return promise;
}

export function recordSyncedJoin(
  record: JoinedEventRecord,
  updatedEvent: CommunityEvent,
): void {
  if (typeof window === "undefined") return;
  cleanupLegacyLocalStorage();

  // 1. Update event's authoritative participantsCount in events cache.
  const existingIndex = cachedEvents.findIndex(
    (item) => item.id === updatedEvent.id,
  );
  if (existingIndex >= 0) {
    setEventsState(
      cachedEvents.map((item, idx) =>
        idx === existingIndex ? updatedEvent : item,
      ),
    );
  } else {
    setEventsState([updatedEvent, ...cachedEvents], storeStatus === "idle" ? "ready" : storeStatus);
  }

  // 2. Update user's joined events cache.
  const normalizedEmail = normalizeEmail(record.userEmail);
  if (normalizedEmail) {
    const existingItems = userJoinedCache.get(normalizedEmail) ?? EMPTY_JOINED_ITEMS;
    const withoutDup = existingItems.filter(
      (entry) => entry.event.id !== updatedEvent.id,
    );
    userJoinedCache.set(
      normalizedEmail,
      sortJoinedItemsByDate([{ record, event: updatedEvent }, ...withoutDup]),
    );
    userJoinedStatus.set(normalizedEmail, "ready");
  }

  // 3. Update event's participants roster cache.
  const existingRoster =
    eventParticipantsCache.get(record.eventId) ?? EMPTY_JOINED_RECORDS;
  const rosterWithoutDup = existingRoster.filter((entry) => {
    if (entry.id === record.id) return false;
    const entryEmail = normalizeEmail(entry.userEmail);
    if (normalizedEmail && entryEmail && entryEmail === normalizedEmail) {
      return false;
    }
    return true;
  });
  eventParticipantsCache.set(
    record.eventId,
    sortParticipantsByJoinedAt([record, ...rosterWithoutDup]),
  );
  eventParticipantsStatus.set(record.eventId, "ready");

  notifyJoinedEventsChanged();
  notifyEventsMutated();
}

export function removeSyncedJoin(
  eventId: string,
  userEmail: string,
  updatedEvent?: CommunityEvent | null,
  participantsCount?: number,
): void {
  if (typeof window === "undefined") return;
  cleanupLegacyLocalStorage();

  const normalizedEmail = normalizeEmail(userEmail);

  // 1. Update event's participantsCount in events cache.
  const existingIndex = cachedEvents.findIndex((item) => item.id === eventId);
  if (existingIndex >= 0) {
    const target = cachedEvents[existingIndex];
    const nextEvent: CommunityEvent = updatedEvent ?? {
      ...target,
      participantsCount:
        typeof participantsCount === "number"
          ? Math.max(0, participantsCount)
          : Math.max(0, target.participantsCount - 1),
    };
    setEventsState(
      cachedEvents.map((item, idx) => (idx === existingIndex ? nextEvent : item)),
    );
  }

  // 2. Remove from user's joined events cache (remember record ID for privacy-projected rosters).
  let removedJoinId: string | null = null;
  if (normalizedEmail) {
    const existingItems = userJoinedCache.get(normalizedEmail) ?? EMPTY_JOINED_ITEMS;
    removedJoinId =
      existingItems.find((entry) => entry.event.id === eventId)?.record.id ??
      null;
    const nextItems = existingItems.filter(
      (entry) => entry.event.id !== eventId,
    );
    userJoinedCache.set(
      normalizedEmail,
      nextItems.length > 0 ? nextItems : EMPTY_JOINED_ITEMS,
    );
  }

  // 3. Remove from event's participants roster cache.
  const existingRoster = eventParticipantsCache.get(eventId);
  if (existingRoster) {
    const nextRoster = existingRoster.filter((entry) => {
      if (removedJoinId && entry.id === removedJoinId) return false;
      const entryEmail = normalizeEmail(entry.userEmail);
      if (normalizedEmail && entryEmail && entryEmail === normalizedEmail) {
        return false;
      }
      return true;
    });
    eventParticipantsCache.set(
      eventId,
      nextRoster.length > 0 ? nextRoster : EMPTY_JOINED_RECORDS,
    );
  }

  notifyJoinedEventsChanged();
  notifyEventsMutated();
}

/**
 * Syncs updated profile name/photo across in-memory created events
 * and cached joined participation records for the signed-in user.
 */
export function syncUserProfileInEventsStore(
  userEmail: string,
  profile: { name: string; photoURL: string },
): void {
  const normalized = normalizeEmail(userEmail);
  if (!normalized) return;

  let eventsChanged = false;
  const nextEvents = cachedEvents.map((item) => {
    if (normalizeEmail(item.creatorEmail) !== normalized) return item;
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
    setEventsState(nextEvents);
  }

  let joinsChanged = false;
  const userItems = userJoinedCache.get(normalized);
  const userJoinIds = new Set<string>();
  if (userItems && userItems.length > 0) {
    for (const entry of userItems) {
      userJoinIds.add(entry.record.id);
    }
    const nextItems = userItems.map((entry) => ({
      ...entry,
      record: {
        ...entry.record,
        userName: profile.name,
        userPhotoURL: profile.photoURL,
      },
    }));
    userJoinedCache.set(normalized, nextItems);
    joinsChanged = true;
  }

  for (const [evId, roster] of eventParticipantsCache.entries()) {
    const matchesUser = (record: JoinedEventRecord) =>
      userJoinIds.has(record.id) ||
      (Boolean(record.userEmail) &&
        normalizeEmail(record.userEmail) === normalized);

    if (!roster.some(matchesUser)) {
      continue;
    }
    eventParticipantsCache.set(
      evId,
      roster.map((r) =>
        matchesUser(r)
          ? { ...r, userName: profile.name, userPhotoURL: profile.photoURL }
          : r,
      ),
    );
    joinsChanged = true;
  }

  if (joinsChanged) {
    notifyJoinedEventsChanged();
  }
}
