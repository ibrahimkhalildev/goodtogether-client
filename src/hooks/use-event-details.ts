"use client";

import * as React from "react";
import {
  getEventHref,
  parseEventRouteParam,
  type EventUrlTarget,
} from "@/lib/events/slug";
import {
  ensureBackendEventsSynced,
  ensureEventParticipantsSynced,
  ensureUserJoinedEventsSynced,
  filterUpcomingEvents,
  findEventByParam,
  getAllEventsSnapshot,
  getEventParticipantsSnapshot,
  getEventSlugMapSnapshot,
  getEventsStatusSnapshot,
  getUserJoinedItemsSnapshot,
  subscribeToEvents,
  subscribeToJoinedEvents,
  syncSingleRemoteEvent,
  type EventsStoreStatus,
} from "@/lib/services/events-store";
import type {
  CommunityEvent,
  JoinedEventItem,
  JoinedEventRecord,
} from "@/types/event";

const emptySubscribe = () => () => {};
const EMPTY_EVENTS: CommunityEvent[] = [];
const EMPTY_JOINS: JoinedEventRecord[] = [];
const EMPTY_JOINED_ITEMS: JoinedEventItem[] = [];
const EMPTY_ID_SET = new Set<string>();
const EMPTY_SLUG_MAP: ReadonlyMap<string, string> = new Map();
const INITIAL_STATUS: EventsStoreStatus = "idle";

export function useEventSlugMap(): ReadonlyMap<string, string> {
  const slugMap = React.useSyncExternalStore(
    subscribeToEvents,
    getEventSlugMapSnapshot,
    () => EMPTY_SLUG_MAP,
  );

  React.useEffect(() => {
    void ensureBackendEventsSynced();
  }, []);

  return slugMap;
}

export function useEventHref(event: EventUrlTarget | null | undefined): string {
  const slugMap = useEventSlugMap();
  if (!event) return "/upcoming-events";
  return getEventHref(event, slugMap);
}

export function useEventDetails(
  eventParam: string,
  userEmail?: string | null,
) {
  const hydrated = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const allEvents = React.useSyncExternalStore(
    subscribeToEvents,
    getAllEventsSnapshot,
    () => EMPTY_EVENTS,
  );
  const status = React.useSyncExternalStore(
    subscribeToEvents,
    getEventsStatusSnapshot,
    () => INITIAL_STATUS,
  );

  const parsedParam = React.useMemo(
    () => parseEventRouteParam(eventParam),
    [eventParam],
  );

  const event = React.useMemo(
    () => (hydrated ? findEventByParam(allEvents, parsedParam.raw) : null),
    [hydrated, allEvents, parsedParam.raw],
  );

  // Always resolve the canonical MongoDB event ID before hitting participant/join caches or APIs.
  const resolvedEventId = event?.id ?? parsedParam.legacyEventId ?? "";

  const eventParticipants = React.useSyncExternalStore(
    subscribeToJoinedEvents,
    () =>
      resolvedEventId
        ? getEventParticipantsSnapshot(resolvedEventId)
        : EMPTY_JOINS,
    () => EMPTY_JOINS,
  );
  const userJoinedItems = React.useSyncExternalStore(
    subscribeToJoinedEvents,
    () => getUserJoinedItemsSnapshot(userEmail),
    () => EMPTY_JOINED_ITEMS,
  );

  const [lookedUpId, setLookedUpId] = React.useState<string | null>(null);
  const lookupTargetId = parsedParam.legacyEventId ?? "";
  const needsRemoteLookup =
    hydrated &&
    !event &&
    Boolean(lookupTargetId) &&
    lookedUpId !== lookupTargetId;

  React.useEffect(() => {
    void ensureBackendEventsSynced();
  }, []);

  React.useEffect(() => {
    if (!hydrated || !resolvedEventId) return;
    void ensureEventParticipantsSynced(resolvedEventId);
  }, [hydrated, resolvedEventId]);

  React.useEffect(() => {
    if (!hydrated || !userEmail) return;
    void ensureUserJoinedEventsSynced(userEmail);
  }, [hydrated, userEmail]);

  React.useEffect(() => {
    if (!needsRemoteLookup || !lookupTargetId) return;
    let cancelled = false;
    void syncSingleRemoteEvent(lookupTargetId).finally(() => {
      if (!cancelled) {
        setLookedUpId(lookupTargetId);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [needsRemoteLookup, lookupTargetId]);

  const joinRecord = React.useMemo(() => {
    const normalized = userEmail?.trim().toLowerCase();
    if (!hydrated || !normalized || !resolvedEventId) return null;

    const fromRoster = eventParticipants.find(
      (record) => record.userEmail.trim().toLowerCase() === normalized,
    );
    if (fromRoster) return fromRoster;

    const fromUserJoined = userJoinedItems.find(
      (item) => item.event.id === resolvedEventId,
    );
    return fromUserJoined?.record ?? null;
  }, [hydrated, userEmail, eventParticipants, userJoinedItems, resolvedEventId]);

  const relatedEvents = React.useMemo(() => {
    if (!hydrated || !event) return EMPTY_EVENTS;
    const upcomingOthers = filterUpcomingEvents(allEvents).filter(
      (item) => item.id !== event.id,
    );
    const sameCategory = upcomingOthers.filter(
      (item) => item.eventType === event.eventType,
    );
    const otherCategories = upcomingOthers.filter(
      (item) => item.eventType !== event.eventType,
    );
    return [...sameCategory, ...otherCategories].slice(0, 3);
  }, [hydrated, allEvents, event]);

  const isWaitingForList =
    !event && (status === "idle" || status === "loading");

  return {
    event,
    relatedEvents,
    isJoined: Boolean(joinRecord),
    joinRecord,
    eventParticipants: hydrated ? eventParticipants : EMPTY_JOINS,
    isLoading: !hydrated || isWaitingForList || needsRemoteLookup,
  };
}

export function useJoinedEventIds(userEmail?: string | null): Set<string> {
  const hydrated = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const userJoinedItems = React.useSyncExternalStore(
    subscribeToJoinedEvents,
    () => getUserJoinedItemsSnapshot(userEmail),
    () => EMPTY_JOINED_ITEMS,
  );

  React.useEffect(() => {
    if (!hydrated || !userEmail) return;
    void ensureUserJoinedEventsSynced(userEmail);
  }, [hydrated, userEmail]);

  return React.useMemo(() => {
    if (!hydrated || !userEmail || userJoinedItems.length === 0) {
      return EMPTY_ID_SET;
    }
    const ids = new Set<string>();
    for (const item of userJoinedItems) {
      ids.add(item.event.id);
    }
    return ids;
  }, [hydrated, userEmail, userJoinedItems]);
}
