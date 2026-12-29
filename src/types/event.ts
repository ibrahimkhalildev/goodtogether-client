import type { EventType } from "@/config/events";

export interface CommunityEvent {
  id: string;
  title: string;
  description: string;
  eventType: EventType;
  thumbnailUrl: string;
  location: string;
  /** ISO 8601 date string representing the scheduled event date. */
  eventDate: string;
  creatorEmail: string;
  creatorName: string;
  creatorPhotoURL: string;
  createdAt: string;
  participantsCount: number;
}

export interface EventFormValues {
  title: string;
  eventType: EventType;
  eventDate: Date | undefined;
  location: string;
  thumbnailUrl: string;
  description: string;
}

export interface CreateEventInput {
  title: string;
  description: string;
  eventType: EventType;
  thumbnailUrl: string;
  location: string;
  eventDate: string;
  creatorEmail: string;
  creatorName: string;
  creatorPhotoURL: string;
}

export interface UpdateEventInput {
  title: string;
  description: string;
  eventType: EventType;
  thumbnailUrl: string;
  location: string;
  eventDate: string;
  creatorName?: string;
  creatorPhotoURL?: string;
}

export type JoinParticipationRole = "Volunteer" | "Donor" | "Support";

export interface JoinedEventRecord {
  id: string;
  eventId: string;
  userEmail: string;
  userName: string;
  userPhotoURL: string;
  role: JoinParticipationRole;
  joinedAt: string;
}

export interface JoinEventInput {
  eventId: string;
  userEmail: string;
  userName: string;
  userPhotoURL: string;
  role?: JoinParticipationRole;
}

export interface JoinedEventItem {
  record: JoinedEventRecord;
  event: CommunityEvent;
}
