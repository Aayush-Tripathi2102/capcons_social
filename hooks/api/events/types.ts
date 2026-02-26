// hooks/api/events/types.ts
import type { TApiBaseResponse } from "@/hooks/api/shared/types";

export interface TSpeaker {
  id?: string;
  name: string;
  profession: string;
}

export interface TAgendaSession {
  id?: string;
  start_time: string;
  end_time: string;
  title: string;
  session_type: string;
}

export interface TEvent {
  _id: string;
  title: string;
  description: string;
  slug: string;
  agenda: TAgendaSession[];
  organizer: string;
  schedule_time: string;
  start_date: string;
  end_date: string;
  max_attendees?: number;
  current_attendees?: number;
  speakers: TSpeaker[];
  address?: {
    address: string;
    pincode: string;
    state: string;
    city?: string;
    landmark?: string;
  };
  price: number;
  offer_price: number;
  currency: string;
  is_highlight: boolean;
  comments_enabled: boolean;
  mode: "online" | "offline";
  event_type: string;
  banner_image?: string;
  created_date?: string;
  last_modified_date?: string;
  tags?: string[];
  seo?: {
    title: string;
    description: string;
    keywords: string[];
  };
  event_status?: number;
  categories?: string[];
  is_recurring?: boolean;
  event_link: string | null;
  recurring_frequency?: "daily" | "weekly" | "monthly";
}

export interface TEventFilters {
  page?: number;
  length?: number;
  search?: string;
  status?: string;
  category?: string;
  tags?: string[];
  startDate?: string;
  endDate?: string;
  eventType?: string;
}

export interface TEventListResponse extends TApiBaseResponse {
  events: TEvent[];
  count: number;
}

export interface TEventDetailResponse extends TApiBaseResponse {
  event: TEvent;
}

export interface TEventMutationResponse extends TApiBaseResponse {
  event: TEvent;
}
