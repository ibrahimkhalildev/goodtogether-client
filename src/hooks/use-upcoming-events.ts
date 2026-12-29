"use client";

import * as React from "react";
import {
  ensureBackendEventsSynced,
  filterUpcomingEvents,
  getAllEventsSnapshot,
  subscribeToEvents,
} from "@/lib/services/events-store";
import type { CommunityEvent } from "@/types/event";

const emptySubscribe = () => () => {};
const EMPTY_EVENTS: CommunityEvent[] = [];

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

  React.useEffect(() => {
    void ensureBackendEventsSynced();
  }, []);

  const events = React.useMemo(
    () => (hydrated ? filterUpcomingEvents(allEvents, limit) : EMPTY_EVENTS),
    [hydrated, allEvents, limit],
  );

  return {
    events,
    isLoading: !hydrated,
  };
}
