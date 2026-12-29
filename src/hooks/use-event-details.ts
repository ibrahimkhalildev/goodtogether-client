"use client";

import * as React from "react";
import {
  ensureBackendEventsSynced,
  ensureEventParticipantsSynced,
  ensureUserJoinedEventsSynced,
  filterUpcomingEvents,
  findEventById,
  getAllEventsSnapshot,
  getEventParticipantsSnapshot,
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
const INITIAL_STATUS: EventsStoreStatus = "idle";

export function useEventDetails(eventId: string, userEmail?: string | null) {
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
  const eventParticipants = React.useSyncExternalStore(
    subscribeToJoinedEvents,
    () => getEventParticipantsSnapshot(eventId),
    () => EMPTY_JOINS,
  );
  const userJoinedItems = React.useSyncExternalStore(
    subscribeToJoinedEvents,
    () => getUserJoinedItemsSnapshot(userEmail),
    () => EMPTY_JOINED_ITEMS,
  );

  const event = React.useMemo(
    () => (hydrated ? findEventById(allEvents, eventId) : null),
    [hydrated, allEvents, eventId],
  );

  const [lookedUpId, setLookedUpId] = React.useState<string | null>(null);
  const needsRemoteLookup = hydrated && !event && lookedUpId !== eventId;

  React.useEffect(() => {
    void ensureBackendEventsSynced();
  }, []);

  React.useEffect(() => {
    if (!hydrated || !eventId) return;
    void ensureEventParticipantsSynced(eventId);
  }, [hydrated, eventId]);

  React.useEffect(() => {
    if (!hydrated || !userEmail) return;
    void ensureUserJoinedEventsSynced(userEmail);
  }, [hydrated, userEmail]);

  React.useEffect(() => {
    if (!needsRemoteLookup) return;
    let cancelled = false;
    void syncSingleRemoteEvent(eventId).finally(() => {
      if (!cancelled) {
        setLookedUpId(eventId);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [needsRemoteLookup, eventId]);

  const joinRecord = React.useMemo(() => {
    const normalized = userEmail?.trim().toLowerCase();
    if (!hydrated || !normalized) return null;

    const fromRoster = eventParticipants.find(
      (record) => record.userEmail.trim().toLowerCase() === normalized,
    );
    if (fromRoster) return fromRoster;

    const fromUserJoined = userJoinedItems.find(
      (item) => item.event.id === eventId,
    );
    return fromUserJoined?.record ?? null;
  }, [hydrated, userEmail, eventParticipants, userJoinedItems, eventId]);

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
