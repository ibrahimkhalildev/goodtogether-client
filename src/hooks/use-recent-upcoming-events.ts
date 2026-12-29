"use client";

import * as React from "react";
import type { EventType } from "@/config/events";
import { fetchRemoteEvents } from "@/lib/services/events-api";
import { subscribeToEventMutations } from "@/lib/services/events-store";
import type { CommunityEvent } from "@/types/event";

const emptySubscribe = () => () => {};
const EMPTY_EVENTS: CommunityEvent[] = [];

interface FetchState {
  key: string;
  events: CommunityEvent[];
  isError: boolean;
}

/**
 * Fetches upcoming events directly from `GET /events?upcoming=true&limit=<n>`
 * so MongoDB applies `.limit()` and date sorting server-side.
 */
export function useRecentUpcomingEvents(
  limit = 6,
  eventType: "all" | EventType = "all",
) {
  const hydrated = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const [reloadTick, setReloadTick] = React.useState(0);
  const [fetchedState, setFetchedState] = React.useState<FetchState | null>(
    null,
  );

  const queryKey = `${limit}:${eventType}:${reloadTick}`;

  // Refresh when an event is created, edited, deleted, joined, or left during this session.
  React.useEffect(() => {
    return subscribeToEventMutations(() => {
      setReloadTick((tick) => tick + 1);
    });
  }, []);

  React.useEffect(() => {
    if (!hydrated) return;

    const controller = new AbortController();

    void fetchRemoteEvents({
      upcoming: true,
      limit,
      eventType: eventType === "all" ? undefined : eventType,
      signal: controller.signal,
    })
      .then((remoteEvents) => {
        if (controller.signal.aborted) return;
        setFetchedState({
          key: queryKey,
          events: remoteEvents,
          isError: false,
        });
      })
      .catch((error: unknown) => {
        if (
          controller.signal.aborted ||
          (error instanceof DOMException && error.name === "AbortError")
        ) {
          return;
        }
        setFetchedState({
          key: queryKey,
          events: EMPTY_EVENTS,
          isError: true,
        });
      });

    return () => {
      controller.abort();
    };
  }, [hydrated, limit, eventType, queryKey]);

  const isLoading = !hydrated || fetchedState?.key !== queryKey;
  const isError = !isLoading && Boolean(fetchedState?.isError);
  const events =
    hydrated && fetchedState && fetchedState.events.length > 0
      ? fetchedState.events
      : EMPTY_EVENTS;

  const retry = React.useCallback(() => {
    setReloadTick((tick) => tick + 1);
  }, []);

  return {
    events,
    isLoading,
    isError,
    retry,
  };
}
