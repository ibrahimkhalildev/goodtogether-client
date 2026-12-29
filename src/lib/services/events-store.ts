import { isBefore, startOfDay } from "date-fns";
import {
  fetchRemoteEventById,
  fetchRemoteEvents,
} from "@/lib/services/events-api";
import type {
  CommunityEvent,
  JoinedEventItem,
  JoinedEventRecord,
  JoinEventInput,
} from "@/types/event";

export const EVENTS_CHANGE_EVENT = "goodtogether-events-change";
const JOINED_EVENTS_STORAGE_KEY = "goodtogether_joined_events_v1";
export const JOINED_EVENTS_CHANGE_EVENT = "goodtogether-joined-events-change";

const LEGACY_DUMMY_EVENT_STORAGE_KEYS = [
  "goodtogether_events_v1",
  "goodtogether_events_v2",
  "goodtogether_events_v3",
  "goodtogether_events_v4",
  "goodtogether_events_v5",
  "goodtogether_events_v6",
] as const;

export type EventsStoreStatus = "idle" | "loading" | "ready" | "error";

const EMPTY_EVENTS: CommunityEvent[] = [];
let cachedEvents: CommunityEvent[] = EMPTY_EVENTS;
let storeStatus: EventsStoreStatus = "idle";
let backendSyncPromise: Promise<void> | null = null;
let hasCleanedLegacyDummyData = false;

function cleanupLegacyDummyStorage(): void {
  if (typeof window === "undefined" || hasCleanedLegacyDummyData) return;
  hasCleanedLegacyDummyData = true;

  try {
    for (const key of LEGACY_DUMMY_EVENT_STORAGE_KEYS) {
      window.localStorage.removeItem(key);
    }

    // Remove any join records pointing at removed dummy seed IDs (evt-*).
    const rawJoins = window.localStorage.getItem(JOINED_EVENTS_STORAGE_KEY);
    if (rawJoins) {
      const parsed = JSON.parse(rawJoins) as JoinedEventRecord[];
      if (Array.isArray(parsed)) {
        const cleaned = parsed.filter(
          (record) =>
            record?.eventId && !record.eventId.startsWith("evt-"),
        );
        if (cleaned.length !== parsed.length) {
          writeStoredJoinedEvents(cleaned);
        }
      }
    }
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

function notifyEventsChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(EVENTS_CHANGE_EVENT));
}

function setEventsState(
  nextEvents: CommunityEvent[],
  nextStatus?: EventsStoreStatus,
): void {
  cachedEvents = nextEvents.length > 0 ? nextEvents : EMPTY_EVENTS;
  if (nextStatus) {
    storeStatus = nextStatus;
  }
  notifyEventsChanged();
}

function applyLocalJoinCounts(
  events: readonly CommunityEvent[],
): CommunityEvent[] {
  const joins = readStoredJoinedEvents();
  if (joins.length === 0) return [...events];

  const joinCounts = new Map<string, number>();
  for (const record of joins) {
    joinCounts.set(record.eventId, (joinCounts.get(record.eventId) ?? 0) + 1);
  }

  return events.map((event) => {
    const localJoinCount = joinCounts.get(event.id) ?? 0;
    if (localJoinCount === 0) return event;
    return {
      ...event,
      participantsCount: Math.max(event.participantsCount, localJoinCount),
    };
  });
}

export function subscribeToEvents(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(EVENTS_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener(EVENTS_CHANGE_EVENT, callback);
  };
}

export function getAllEventsSnapshot(): CommunityEvent[] {
  return cachedEvents;
}

export function getEventsStatusSnapshot(): EventsStoreStatus {
  return storeStatus;
}

export function upsertSyncedEvent(event: CommunityEvent): void {
  if (typeof window === "undefined") return;
  cleanupLegacyDummyStorage();

  const [withJoins] = applyLocalJoinCounts([event]);
  const existingIndex = cachedEvents.findIndex(
    (item) => item.id === withJoins.id,
  );
  const next =
    existingIndex >= 0
      ? cachedEvents.map((item, idx) =>
          idx === existingIndex ? withJoins : item,
        )
      : [withJoins, ...cachedEvents];

  setEventsState(next, storeStatus === "idle" ? "ready" : storeStatus);
}

export async function refreshBackendEvents(): Promise<void> {
  if (typeof window === "undefined") return;
  cleanupLegacyDummyStorage();

  if (storeStatus === "idle") {
    storeStatus = "loading";
    notifyEventsChanged();
  }

  try {
    const remoteEvents = await fetchRemoteEvents();
    setEventsState(applyLocalJoinCounts(remoteEvents), "ready");
  } catch {
    storeStatus = "error";
    notifyEventsChanged();
  }
}

export function ensureBackendEventsSynced(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.resolve();
  }
  cleanupLegacyDummyStorage();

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
  cleanupLegacyDummyStorage();

  try {
    const remote = await fetchRemoteEventById(eventId);
    if (remote) {
      const [withJoins] = applyLocalJoinCounts([remote]);
      upsertSyncedEvent(withJoins);
      return withJoins;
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
  const normalized = creatorEmail.trim().toLowerCase();
  if (!normalized) return [];
  return events
    .filter((item) => item.creatorEmail.trim().toLowerCase() === normalized)
    .sort(
      (a, b) =>
        new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime(),
    );
}

export function deleteLocalEvent(
  eventId: string,
  requesterEmail: string,
): { ok: true } | { ok: false; error: string } {
  const existing = cachedEvents.find((item) => item.id === eventId);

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

  setEventsState(cachedEvents.filter((item) => item.id !== eventId));

  // Remove any local join records referencing the deleted event.
  const currentJoins = readStoredJoinedEvents();
  const nextJoins = currentJoins.filter((record) => record.eventId !== eventId);
  if (nextJoins.length !== currentJoins.length) {
    writeStoredJoinedEvents(nextJoins);
  }

  return { ok: true };
}

// ---------------------------------------------------------------------------
// Joined Events Store (Client tracking until backend /join endpoints are added)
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

  const targetIndex = cachedEvents.findIndex(
    (item) => item.id === input.eventId,
  );
  if (targetIndex === -1) {
    return { ok: false, error: "This event could not be found." };
  }

  const targetEvent = cachedEvents[targetIndex];
  const todayStart = startOfDay(new Date());
  if (isBefore(startOfDay(new Date(targetEvent.eventDate)), todayStart)) {
    return {
      ok: false,
      error: "Registration is closed because this event has already passed.",
    };
  }

  const joins = readStoredJoinedEvents();
  const alreadyJoined = findUserJoinRecord(
    joins,
    input.eventId,
    normalizedEmail,
  );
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

  const nextEvents = [...cachedEvents];
  nextEvents[targetIndex] = updatedEvent;

  writeStoredJoinedEvents([newRecord, ...joins]);
  setEventsState(nextEvents);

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

  const targetIndex = cachedEvents.findIndex((item) => item.id === eventId);
  if (targetIndex === -1) {
    return { ok: false, error: "This event could not be found." };
  }

  const targetEvent = cachedEvents[targetIndex];
  const updatedEvent: CommunityEvent = {
    ...targetEvent,
    participantsCount: Math.max(0, targetEvent.participantsCount - 1),
  };

  const nextEvents = [...cachedEvents];
  nextEvents[targetIndex] = updatedEvent;

  writeStoredJoinedEvents(
    joins.filter((record) => record.id !== existingRecord.id),
  );
  setEventsState(nextEvents);

  return { ok: true, event: updatedEvent };
}

/**
 * Syncs updated profile name/photo across in-memory created events
 * and locally tracked joined participation records for the signed-in user.
 */
export function syncUserProfileInEventsStore(
  userEmail: string,
  profile: { name: string; photoURL: string },
): void {
  const normalized = userEmail.trim().toLowerCase();
  if (!normalized) return;

  let eventsChanged = false;
  const nextEvents = cachedEvents.map((item) => {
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
    setEventsState(nextEvents);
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
