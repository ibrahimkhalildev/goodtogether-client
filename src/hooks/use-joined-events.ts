"use client";

import * as React from "react";
import {
  ensureBackendEventsSynced,
  filterJoinedEventsByUser,
  getAllEventsSnapshot,
  getEventsStatusSnapshot,
  getJoinedEventsSnapshot,
  subscribeToEvents,
  subscribeToJoinedEvents,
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
const INITIAL_STATUS: EventsStoreStatus = "idle";

export function useJoinedEvents(userEmail?: string | null) {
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

  React.useEffect(() => {
    void ensureBackendEventsSynced();
  }, []);

  const joinedEvents = React.useMemo(
    () =>
      hydrated && userEmail
        ? filterJoinedEventsByUser(allEvents, allJoins, userEmail)
        : EMPTY_JOINED_ITEMS,
    [hydrated, allEvents, allJoins, userEmail],
  );

  return {
    joinedEvents,
    isLoading: !hydrated || status === "idle" || status === "loading",
  };
}
