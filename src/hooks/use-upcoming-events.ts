"use client";

import * as React from "react";
import {
  ensureBackendEventsSynced,
  filterUpcomingEvents,
  getAllEventsSnapshot,
  getEventsStatusSnapshot,
  subscribeToEvents,
  type EventsStoreStatus,
} from "@/lib/services/events-store";
import type { CommunityEvent } from "@/types/event";

const emptySubscribe = () => () => {};
const EMPTY_EVENTS: CommunityEvent[] = [];
const INITIAL_STATUS: EventsStoreStatus = "idle";

export function useUpcomingEvents(limit?: number) {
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

  React.useEffect(() => {
    void ensureBackendEventsSynced();
  }, []);

  const events = React.useMemo(
    () => (hydrated ? filterUpcomingEvents(allEvents, limit) : EMPTY_EVENTS),
    [hydrated, allEvents, limit],
  );

  return {
    events,
    isLoading: !hydrated || status === "idle" || status === "loading",
  };
}
