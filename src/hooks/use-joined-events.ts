"use client";

import * as React from "react";
import {
  ensureUserJoinedEventsSynced,
  getUserJoinedItemsSnapshot,
  getUserJoinedStatusSnapshot,
  subscribeToJoinedEvents,
  type EventsStoreStatus,
} from "@/lib/services/events-store";
import type { JoinedEventItem } from "@/types/event";

const emptySubscribe = () => () => {};
const EMPTY_JOINED_ITEMS: JoinedEventItem[] = [];
const INITIAL_STATUS: EventsStoreStatus = "idle";

export function useJoinedEvents(userEmail?: string | null) {
  const hydrated = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const joinedEvents = React.useSyncExternalStore(
    subscribeToJoinedEvents,
    () => getUserJoinedItemsSnapshot(userEmail),
    () => EMPTY_JOINED_ITEMS,
  );
  const status = React.useSyncExternalStore(
    subscribeToJoinedEvents,
    () => getUserJoinedStatusSnapshot(userEmail),
    () => INITIAL_STATUS,
  );

  React.useEffect(() => {
    if (!hydrated || !userEmail) return;
    void ensureUserJoinedEventsSynced(userEmail);
  }, [hydrated, userEmail]);

  return {
    joinedEvents: hydrated && userEmail ? joinedEvents : EMPTY_JOINED_ITEMS,
    isLoading:
      !hydrated ||
      (Boolean(userEmail) && (status === "idle" || status === "loading")),
  };
}
