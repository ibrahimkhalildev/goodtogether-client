import type { EventType } from "@/config/events";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  photoURL: string;
  location?: string;
  phone?: string;
  bio?: string;
  preferredCauses?: EventType[];
  joinedSince?: string;
}
