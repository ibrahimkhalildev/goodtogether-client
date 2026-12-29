import { EVENT_TYPES, type EventType } from "@/config/events";
import { authorizedApiFetch } from "@/lib/auth-token";
import type {
  CommunityEvent,
  CreateEventInput,
  JoinedEventItem,
  JoinedEventRecord,
  JoinEventInput,
  JoinParticipationRole,
  UpdateEventInput,
} from "@/types/event";

const DEFAULT_API_BASE_URL = "https://goodtogether-server.vercel.app";
const VALID_EVENT_TYPES = new Set<string>(EVENT_TYPES);
const VALID_JOIN_ROLES = new Set<JoinParticipationRole>([
  "Volunteer",
  "Donor",
  "Support",
]);

export function getEventsApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  return (configured || DEFAULT_API_BASE_URL).replace(/\/+$/, "");
}

interface RawBackendEvent {
  _id?: string;
  id?: string;
  title?: string;
  description?: string;
  eventType?: string;
  thumbnailUrl?: string;
  location?: string;
  eventDate?: string;
  creatorEmail?: string;
  creatorName?: string;
  creatorPhoto?: string;
  creatorPhotoURL?: string;
  createdAt?: string;
  participantsCount?: number;
}

function normalizeEventType(raw?: string): EventType {
  if (raw && VALID_EVENT_TYPES.has(raw)) {
    return raw as EventType;
  }
  return "Donation";
}

function fallbackOrganizerName(email?: string): string {
  const local = (email ?? "").split("@")[0]?.trim();
  if (!local) return "Community Organizer";
  return local
    .replace(/[._-]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function normalizeBackendEvent(
  raw: RawBackendEvent,
  fallback?: Partial<CreateEventInput>,
): CommunityEvent | null {
  const id = String(raw.id ?? raw._id ?? "").trim();
  const title = (raw.title ?? fallback?.title ?? "").trim();
  const eventDate = (raw.eventDate ?? fallback?.eventDate ?? "").trim();

  if (!id || !title || !eventDate) {
    return null;
  }

  const creatorEmail = (raw.creatorEmail ?? fallback?.creatorEmail ?? "").trim();

  return {
    id,
    title,
    description: (raw.description ?? fallback?.description ?? "").trim(),
    eventType: normalizeEventType(raw.eventType ?? fallback?.eventType),
    thumbnailUrl: (raw.thumbnailUrl ?? fallback?.thumbnailUrl ?? "").trim(),
    location: (raw.location ?? fallback?.location ?? "").trim(),
    eventDate,
    creatorEmail,
    creatorName:
      (raw.creatorName ?? fallback?.creatorName ?? "").trim() ||
      fallbackOrganizerName(creatorEmail),
    creatorPhotoURL: (
      raw.creatorPhotoURL ??
      raw.creatorPhoto ??
      fallback?.creatorPhotoURL ??
      ""
    ).trim(),
    createdAt: raw.createdAt || new Date().toISOString(),
    participantsCount:
      typeof raw.participantsCount === "number" &&
      Number.isFinite(raw.participantsCount)
        ? Math.max(0, raw.participantsCount)
        : 0,
  };
}

export interface CreateRemoteEventFailure {
  ok: false;
  message: string;
  errors?: Record<string, string>;
}

export interface CreateRemoteEventSuccess {
  ok: true;
  event: CommunityEvent;
}

export type CreateRemoteEventResult =
  | CreateRemoteEventSuccess
  | CreateRemoteEventFailure;

export interface UpdateRemoteEventFailure {
  ok: false;
  message: string;
  errors?: Record<string, string>;
  status?: number;
}

export interface UpdateRemoteEventSuccess {
  ok: true;
  event: CommunityEvent;
}

export type UpdateRemoteEventResult =
  | UpdateRemoteEventSuccess
  | UpdateRemoteEventFailure;

export interface DeleteRemoteEventFailure {
  ok: false;
  message: string;
  errors?: Record<string, string>;
  status?: number;
}

export interface DeleteRemoteEventSuccess {
  ok: true;
  deletedId: string;
  deletedCount: number;
}

export type DeleteRemoteEventResult =
  | DeleteRemoteEventSuccess
  | DeleteRemoteEventFailure;

export async function createRemoteEvent(
  input: CreateEventInput,
): Promise<CreateRemoteEventResult> {
  const endpoint = `${getEventsApiBaseUrl()}/events`;

  try {
    const response = await authorizedApiFetch(
      endpoint,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: input.title,
          description: input.description,
          eventType: input.eventType,
          thumbnailUrl: input.thumbnailUrl,
          location: input.location,
          eventDate: input.eventDate,
          creatorEmail: input.creatorEmail,
          creatorName: input.creatorName,
          creatorPhoto: input.creatorPhotoURL,
          creatorPhotoURL: input.creatorPhotoURL,
        }),
      },
      { expectedEmail: input.creatorEmail },
    );

    if (!response) {
      return {
        ok: false,
        message: "Your session has expired. Please sign in again to create an event.",
      };
    }

    const payload = (await response.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
      errors?: Record<string, string>;
      event?: RawBackendEvent;
      data?: RawBackendEvent;
      insertedId?: string;
    } | null;

    if (!response.ok || payload?.success === false) {
      return {
        ok: false,
        message:
          payload?.message ||
          `Could not publish event (HTTP ${response.status}). Please try again.`,
        errors: payload?.errors,
      };
    }

    const rawEvent: RawBackendEvent = payload?.event ??
      payload?.data ?? {
        ...input,
        id: payload?.insertedId,
      };

    const normalized = normalizeBackendEvent(rawEvent, input);
    if (!normalized) {
      return {
        ok: false,
        message: "Event was saved, but the server returned an unexpected shape.",
      };
    }

    return { ok: true, event: normalized };
  } catch {
    return {
      ok: false,
      message:
        "Unable to reach the GoodTogether server right now. Check your connection and try again.",
    };
  }
}

export async function updateRemoteEvent(
  eventId: string,
  requesterEmail: string,
  patch: UpdateEventInput,
  existingFallback?: Partial<CreateEventInput>,
): Promise<UpdateRemoteEventResult> {
  const endpoint = `${getEventsApiBaseUrl()}/events/${encodeURIComponent(eventId)}`;
  const normalizedRequester = requesterEmail.trim().toLowerCase();

  const body: Record<string, string> = {
    title: patch.title,
    description: patch.description,
    eventType: patch.eventType,
    thumbnailUrl: patch.thumbnailUrl,
    location: patch.location,
    eventDate: patch.eventDate,
    creatorEmail: normalizedRequester,
  };

  if (patch.creatorName !== undefined) {
    body.creatorName = patch.creatorName;
  }
  if (patch.creatorPhotoURL !== undefined) {
    body.creatorPhoto = patch.creatorPhotoURL;
  }

  try {
    const response = await authorizedApiFetch(
      endpoint,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      },
      { expectedEmail: normalizedRequester },
    );

    if (!response) {
      return {
        ok: false,
        status: 401,
        message: "Your session has expired. Please sign in again to update this event.",
      };
    }

    const payload = (await response.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
      errors?: Record<string, string>;
      event?: RawBackendEvent;
      data?: RawBackendEvent;
    } | null;

    if (!response.ok || payload?.success === false) {
      return {
        ok: false,
        status: response.status,
        message:
          payload?.message ||
          `Could not update event (HTTP ${response.status}). Please try again.`,
        errors: payload?.errors,
      };
    }

    const rawEvent: RawBackendEvent = payload?.event ??
      payload?.data ?? {
        ...existingFallback,
        ...patch,
        id: eventId,
        creatorEmail: normalizedRequester,
      };

    const normalized = normalizeBackendEvent(rawEvent, {
      ...existingFallback,
      ...patch,
      creatorEmail: normalizedRequester,
    });

    if (!normalized) {
      return {
        ok: false,
        status: response.status,
        message:
          "Event was updated, but the server returned an unexpected shape.",
      };
    }

    return { ok: true, event: normalized };
  } catch {
    return {
      ok: false,
      message:
        "Unable to reach the GoodTogether server right now. Check your connection and try again.",
    };
  }
}

export async function deleteRemoteEvent(
  eventId: string,
  requesterEmail: string,
): Promise<DeleteRemoteEventResult> {
  const normalizedRequester = requesterEmail.trim().toLowerCase();
  const query = normalizedRequester
    ? `?creatorEmail=${encodeURIComponent(normalizedRequester)}`
    : "";
  const endpoint = `${getEventsApiBaseUrl()}/events/${encodeURIComponent(eventId)}${query}`;

  try {
    const response = await authorizedApiFetch(
      endpoint,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: normalizedRequester
          ? JSON.stringify({ creatorEmail: normalizedRequester })
          : undefined,
      },
      { expectedEmail: normalizedRequester },
    );

    if (!response) {
      return {
        ok: false,
        status: 401,
        message: "Your session has expired. Please sign in again to delete this event.",
      };
    }

    const payload = (await response.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
      errors?: Record<string, string>;
      deletedCount?: number;
      deletedId?: string;
    } | null;

    if (!response.ok || payload?.success === false) {
      return {
        ok: false,
        status: response.status,
        message:
          payload?.message ||
          `Could not delete event (HTTP ${response.status}). Please try again.`,
        errors: payload?.errors,
      };
    }

    return {
      ok: true,
      deletedId: String(payload?.deletedId ?? eventId),
      deletedCount:
        typeof payload?.deletedCount === "number" ? payload.deletedCount : 1,
    };
  } catch {
    return {
      ok: false,
      message:
        "Unable to reach the GoodTogether server right now. Check your connection and try again.",
    };
  }
}

export interface FetchRemoteEventsOptions {
  upcoming?: boolean;
  limit?: number;
  eventType?: string;
  sort?: "date_asc" | "date_desc" | "newest";
  signal?: AbortSignal;
}

export async function fetchRemoteEvents(
  options?: FetchRemoteEventsOptions,
): Promise<CommunityEvent[]> {
  const params = new URLSearchParams();
  if (options?.upcoming) {
    params.set("upcoming", "true");
  }
  if (typeof options?.limit === "number" && options.limit > 0) {
    params.set("limit", String(Math.floor(options.limit)));
  }
  if (options?.eventType && options.eventType.toLowerCase() !== "all") {
    params.set("eventType", options.eventType);
  }
  if (options?.sort && options.sort !== "date_asc") {
    params.set("sort", options.sort);
  }

  const queryString = params.toString();
  const endpoint = `${getEventsApiBaseUrl()}/events${queryString ? `?${queryString}` : ""}`;
  const response = await fetch(endpoint, {
    cache: "no-store",
    signal: options?.signal,
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch events (HTTP ${response.status})`);
  }

  const payload = (await response.json()) as {
    events?: RawBackendEvent[];
    data?: RawBackendEvent[];
  } | RawBackendEvent[];

  const list = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.events)
      ? payload.events
      : Array.isArray(payload?.data)
        ? payload.data
        : [];

  const normalized: CommunityEvent[] = [];
  for (const item of list) {
    const parsed = normalizeBackendEvent(item);
    if (parsed) normalized.push(parsed);
  }
  return normalized;
}

export async function fetchRemoteEventById(
  eventId: string,
): Promise<CommunityEvent | null> {
  const endpoint = `${getEventsApiBaseUrl()}/events/${encodeURIComponent(eventId)}`;
  const response = await fetch(endpoint, { cache: "no-store" });
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Failed to fetch event (HTTP ${response.status})`);
  }

  const payload = (await response.json()) as {
    event?: RawBackendEvent;
    data?: RawBackendEvent;
  } & RawBackendEvent;

  const raw = payload?.event ?? payload?.data ?? payload;
  return normalizeBackendEvent(raw);
}

// ---------------------------------------------------------------------------
// Join Event & Volunteer Roster API (MongoDB: joined_events)
// ---------------------------------------------------------------------------

interface RawBackendJoinRecord {
  _id?: string;
  id?: string;
  eventId?: string;
  event?: RawBackendEvent | null;
  eventTitle?: string;
  eventType?: string;
  eventDate?: string;
  eventLocation?: string;
  eventThumbnailUrl?: string;
  userEmail?: string;
  userName?: string;
  userPhotoURL?: string | null;
  userPhoto?: string | null;
  role?: string;
  joinedAt?: string;
}

function normalizeJoinRole(raw?: string): JoinParticipationRole {
  if (raw && VALID_JOIN_ROLES.has(raw as JoinParticipationRole)) {
    return raw as JoinParticipationRole;
  }
  return "Volunteer";
}

function normalizeBackendJoinRecord(
  raw: RawBackendJoinRecord,
  fallback?: Partial<JoinEventInput>,
  options?: { allowEmptyEmail?: boolean },
): JoinedEventRecord | null {
  const id = String(raw.id ?? raw._id ?? "").trim();
  const eventId = String(raw.eventId ?? fallback?.eventId ?? "").trim();
  const userEmail = String(raw.userEmail ?? fallback?.userEmail ?? "")
    .trim()
    .toLowerCase();

  if (!id || !eventId || (!options?.allowEmptyEmail && !userEmail)) {
    return null;
  }

  return {
    id,
    eventId,
    userEmail,
    userName:
      String(raw.userName ?? fallback?.userName ?? "").trim() ||
      (userEmail ? fallbackOrganizerName(userEmail) : "Community Volunteer"),
    userPhotoURL: String(
      raw.userPhotoURL ?? raw.userPhoto ?? fallback?.userPhotoURL ?? "",
    ).trim(),
    role: normalizeJoinRole(raw.role ?? fallback?.role),
    joinedAt: raw.joinedAt || new Date().toISOString(),
  };
}

function normalizeBackendJoinedItem(
  raw: RawBackendJoinRecord,
): JoinedEventItem | null {
  const record = normalizeBackendJoinRecord(raw);
  if (!record) return null;

  const rawEvent: RawBackendEvent = raw.event
    ? {
        ...raw.event,
        id: raw.event.id ?? raw.event._id ?? record.eventId,
      }
    : {
        id: record.eventId,
        title: raw.eventTitle,
        eventType: raw.eventType,
        eventDate: raw.eventDate,
        location: raw.eventLocation,
        thumbnailUrl: raw.eventThumbnailUrl,
      };

  const event = normalizeBackendEvent(rawEvent);
  if (!event) return null;

  return { record, event };
}

export interface JoinRemoteEventFailure {
  ok: false;
  message: string;
  status?: number;
}

export interface JoinRemoteEventSuccess {
  ok: true;
  record: JoinedEventRecord;
  event: CommunityEvent;
}

export type JoinRemoteEventResult =
  | JoinRemoteEventSuccess
  | JoinRemoteEventFailure;

export async function joinRemoteEvent(
  input: JoinEventInput,
  existingEventFallback?: CommunityEvent,
): Promise<JoinRemoteEventResult> {
  const endpoint = `${getEventsApiBaseUrl()}/events/${encodeURIComponent(input.eventId)}/join`;
  const normalizedEmail = input.userEmail.trim().toLowerCase();

  try {
    const response = await authorizedApiFetch(
      endpoint,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userEmail: normalizedEmail,
          userName: input.userName.trim() || "Community Volunteer",
          userPhotoURL: input.userPhotoURL,
          role: input.role ?? "Volunteer",
        }),
      },
      { expectedEmail: normalizedEmail },
    );

    if (!response) {
      return {
        ok: false,
        status: 401,
        message: "Your session has expired. Please sign in again to join this event.",
      };
    }

    const payload = (await response.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
      insertedId?: string;
      join?: RawBackendJoinRecord;
      event?: RawBackendEvent;
    } | null;

    if (!response.ok || payload?.success === false) {
      return {
        ok: false,
        status: response.status,
        message:
          payload?.message ||
          `Could not join event (HTTP ${response.status}). Please try again.`,
      };
    }

    const rawJoin: RawBackendJoinRecord = payload?.join ?? {
      id: payload?.insertedId ?? `join-${input.eventId}-${normalizedEmail}`,
      eventId: input.eventId,
      userEmail: normalizedEmail,
      userName: input.userName,
      userPhotoURL: input.userPhotoURL,
      role: input.role ?? "Volunteer",
      joinedAt: new Date().toISOString(),
    };

    const record = normalizeBackendJoinRecord(rawJoin, input);
    const event = payload?.event
      ? normalizeBackendEvent(payload.event, existingEventFallback)
      : existingEventFallback
        ? {
            ...existingEventFallback,
            participantsCount: existingEventFallback.participantsCount + 1,
          }
        : null;

    if (!record || !event) {
      return {
        ok: false,
        status: response.status,
        message:
          "You joined the event, but the server returned an unexpected response.",
      };
    }

    return { ok: true, record, event };
  } catch {
    return {
      ok: false,
      message:
        "Unable to reach the GoodTogether server right now. Check your connection and try again.",
    };
  }
}

export interface LeaveRemoteEventFailure {
  ok: false;
  message: string;
  status?: number;
}

export interface LeaveRemoteEventSuccess {
  ok: true;
  participantsCount: number;
  event: CommunityEvent | null;
}

export type LeaveRemoteEventResult =
  | LeaveRemoteEventSuccess
  | LeaveRemoteEventFailure;

export async function leaveRemoteEvent(
  eventId: string,
  userEmail: string,
): Promise<LeaveRemoteEventResult> {
  const normalizedEmail = userEmail.trim().toLowerCase();
  const query = normalizedEmail
    ? `?userEmail=${encodeURIComponent(normalizedEmail)}`
    : "";
  const endpoint = `${getEventsApiBaseUrl()}/events/${encodeURIComponent(eventId)}/join${query}`;

  try {
    const response = await authorizedApiFetch(
      endpoint,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: normalizedEmail
          ? JSON.stringify({ userEmail: normalizedEmail })
          : undefined,
      },
      { expectedEmail: normalizedEmail },
    );

    if (!response) {
      return {
        ok: false,
        status: 401,
        message:
          "Your session has expired. Please sign in again to update your participation.",
      };
    }

    const payload = (await response.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
      participantsCount?: number;
      event?: RawBackendEvent | null;
    } | null;

    if (!response.ok || payload?.success === false) {
      return {
        ok: false,
        status: response.status,
        message:
          payload?.message ||
          `Could not cancel participation (HTTP ${response.status}). Please try again.`,
      };
    }

    const event = payload?.event ? normalizeBackendEvent(payload.event) : null;
    const participantsCount =
      typeof payload?.participantsCount === "number" &&
      Number.isFinite(payload.participantsCount)
        ? Math.max(0, payload.participantsCount)
        : (event?.participantsCount ?? 0);

    return {
      ok: true,
      participantsCount,
      event,
    };
  } catch {
    return {
      ok: false,
      message:
        "Unable to reach the GoodTogether server right now. Check your connection and try again.",
    };
  }
}

export async function fetchRemoteJoinedEvents(
  userEmail: string,
  signal?: AbortSignal,
): Promise<JoinedEventItem[]> {
  const normalizedEmail = userEmail.trim().toLowerCase();
  if (!normalizedEmail) return [];

  const endpoint = `${getEventsApiBaseUrl()}/joined-events?userEmail=${encodeURIComponent(normalizedEmail)}`;
  const response = await authorizedApiFetch(
    endpoint,
    { cache: "no-store", signal },
    { expectedEmail: normalizedEmail },
  );
  if (!response) {
    throw new Error("Authentication required to fetch joined events.");
  }
  if (!response.ok) {
    throw new Error(`Failed to fetch joined events (HTTP ${response.status})`);
  }

  const payload = (await response.json()) as {
    joinedEvents?: RawBackendJoinRecord[];
    data?: RawBackendJoinRecord[];
  } | RawBackendJoinRecord[];

  const list = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.joinedEvents)
      ? payload.joinedEvents
      : Array.isArray(payload?.data)
        ? payload.data
        : [];

  const items: JoinedEventItem[] = [];
  for (const raw of list) {
    const parsed = normalizeBackendJoinedItem(raw);
    if (parsed) items.push(parsed);
  }
  return items;
}

export async function fetchRemoteEventParticipants(
  eventId: string,
  signal?: AbortSignal,
): Promise<JoinedEventRecord[]> {
  if (!eventId.trim()) return [];

  const endpoint = `${getEventsApiBaseUrl()}/events/${encodeURIComponent(eventId)}/participants`;
  const response = await fetch(endpoint, { cache: "no-store", signal });
  if (response.status === 404) return [];
  if (!response.ok) {
    throw new Error(
      `Failed to fetch event participants (HTTP ${response.status})`,
    );
  }

  const payload = (await response.json()) as {
    participants?: RawBackendJoinRecord[];
    data?: RawBackendJoinRecord[];
  } | RawBackendJoinRecord[];

  const list = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.participants)
      ? payload.participants
      : Array.isArray(payload?.data)
        ? payload.data
        : [];

  const records: JoinedEventRecord[] = [];
  for (const raw of list) {
    const parsed = normalizeBackendJoinRecord(
      raw,
      { eventId },
      { allowEmptyEmail: true },
    );
    if (parsed) records.push(parsed);
  }
  return records;
}
