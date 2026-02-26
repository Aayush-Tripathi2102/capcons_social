// hooks/api/events/index.ts

export {
  useGetEvents,
  useGetHighlightedEvents,
  useGetEventById,
  useCreateEvent,
  useUpdateEvent,
  useDeleteEvent,
  eventQueryKeys,
} from "./queries";

export type { TEvent, TEventListResponse as TEventsResponse } from "./types";
