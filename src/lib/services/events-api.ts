import { EVENT_TYPES, type EventType } from "@/config/events";
import type {
  CommunityEvent,
  CreateEventInput,
  UpdateEventInput,
} from "@/types/event";

const DEFAULT_API_BASE_URL = "https://goodtogether-server.vercel.app";
const VALID_EVENT_TYPES = new Set<string>(EVENT_TYPES);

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
    const response = await fetch(endpoint, {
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
    });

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
    const response = await fetch(endpoint, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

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
    const response = await fetch(endpoint, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: normalizedRequester
        ? JSON.stringify({ creatorEmail: normalizedRequester })
        : undefined,
    });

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

export async function fetchRemoteEvents(): Promise<CommunityEvent[]> {
  const endpoint = `${getEventsApiBaseUrl()}/events`;
  const response = await fetch(endpoint, { cache: "no-store" });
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
