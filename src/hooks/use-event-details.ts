"use client";

import * as React from "react";
import {
  ensureBackendEventsSynced,
  filterJoinRecordsByEvent,
  filterUpcomingEvents,
  findEventById,
  findUserJoinRecord,
  getAllEventsSnapshot,
  getEventsStatusSnapshot,
  getJoinedEventsSnapshot,
  subscribeToEvents,
  subscribeToJoinedEvents,
  syncSingleRemoteEvent,
  type EventsStoreStatus,
} from "@/lib/services/events-store";
import type { CommunityEvent, JoinedEventRecord } from "@/types/event";

const emptySubscribe = () => () => {};
const EMPTY_EVENTS: CommunityEvent[] = [];
const EMPTY_JOINS: JoinedEventRecord[] = [];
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
  const allJoins = React.useSyncExternalStore(
    subscribeToJoinedEvents,
    getJoinedEventsSnapshot,
    () => EMPTY_JOINS,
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

  const joinRecord = React.useMemo(
    () =>
      hydrated ? findUserJoinRecord(allJoins, eventId, userEmail) : null,
    [hydrated, allJoins, eventId, userEmail],
  );

  const eventParticipants = React.useMemo(
    () => (hydrated ? filterJoinRecordsByEvent(allJoins, eventId) : EMPTY_JOINS),
    [hydrated, allJoins, eventId],
  );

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
    eventParticipants,
    isLoading: !hydrated || isWaitingForList || needsRemoteLookup,
  };
}

export function useJoinedEventIds(userEmail?: string | null): Set<string> {
  const hydrated = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const allJoins = React.useSyncExternalStore(
    subscribeToJoinedEvents,
    getJoinedEventsSnapshot,
    () => EMPTY_JOINS,
  );

  return React.useMemo(() => {
    const normalized = userEmail?.trim().toLowerCase();
    if (!hydrated || !normalized) return EMPTY_ID_SET;
    const ids = new Set<string>();
    for (const record of allJoins) {
      if (record.userEmail.trim().toLowerCase() === normalized) {
        ids.add(record.eventId);
      }
    }
    return ids;
  }, [hydrated, allJoins, userEmail]);
}
