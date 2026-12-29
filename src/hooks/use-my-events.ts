"use client";

import * as React from "react";
import {
  ensureBackendEventsSynced,
  filterEventsByCreator,
  getAllEventsSnapshot,
  subscribeToEvents,
} from "@/lib/services/events-store";
import type { CommunityEvent } from "@/types/event";

const emptySubscribe = () => () => {};
const EMPTY_EVENTS: CommunityEvent[] = [];

export function useMyEvents(creatorEmail?: string | null) {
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
    () =>
      hydrated && creatorEmail
        ? filterEventsByCreator(allEvents, creatorEmail)
        : EMPTY_EVENTS,
    [hydrated, allEvents, creatorEmail],
  );

  return {
    events,
    isLoading: !hydrated,
  };
}
