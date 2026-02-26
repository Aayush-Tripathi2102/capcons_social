// hooks/api/events/queries.tsx
import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS } from "@/config/constants";
import { createNotification } from "@/components/notifications/notifications";
import { localStorageService } from "@/lib/localStorage";
import type {
  TEvent,
  TEventFilters,
  TEventListResponse,
  TEventDetailResponse,
  TEventMutationResponse,
} from "./types";

export const eventQueryKeys = {
  list: (filters: TEventFilters) => ["events", filters] as const,
  detail: (id: string) => ["event", id] as const,
  highlighted: ["events", "highlighted"] as const,
};

/**
 * Fetch events with full filters (preserved legacy logic).
 */
export const fetchEvents = async (
  filters: TEventFilters,
): Promise<TEventListResponse> => {
  const activeCircleId = localStorageService.getActiveWorkspaceId();
  const params = new URLSearchParams();

  if (filters.page) params.append("page", filters.page.toString());
  if (filters.length) params.append("length", filters.length.toString());
  if (filters.startDate) params.append("startDate", filters.startDate);
  if (filters.endDate) params.append("endDate", filters.endDate);
  if (filters.search) params.append("search", filters.search);
  if (filters.status) params.append("status", filters.status);
  if (filters.category) params.append("category", filters.category);
  if (filters.eventType) params.append("event_type", filters.eventType);
  if (filters.tags?.length) {
    filters.tags.forEach((t) => params.append("tags", t));
  }
  params.append("circleId", activeCircleId ?? "");

  const { data } = await apiRequest.get<TEventListResponse>(
    `${API_ENDPOINTS.utils.events}?${params.toString()}`,
  );
  return data;
};

export const fetchHighlightedEvents = async (): Promise<TEvent[]> => {
  const activeCircleId = localStorageService.getActiveWorkspaceId();
  const { data } = await apiRequest.get<TEventListResponse>(
    `${API_ENDPOINTS.utils.eventHighlight}?circleId=${activeCircleId ?? ""}`,
  );
  return data.events;
};

export const fetchEventById = async (id: string): Promise<TEvent> => {
  const { data } = await apiRequest.get<TEventDetailResponse>(
    `${API_ENDPOINTS.utils.eventDetail(id)}`,
  );
  return data.event;
};

export const createEventFn = async (
  payload: Partial<TEvent>,
): Promise<TEvent> => {
  const { data } = await apiRequest.post<TEventMutationResponse>(
    API_ENDPOINTS.utils.eventBase,
    payload,
  );
  return data.event;
};

export const updateEventFn = async (payload: {
  _id: string;
  updates: Partial<TEvent>;
}): Promise<TEvent> => {
  const activeCircleId = localStorageService.getActiveWorkspaceId() ?? "";
  const { data } = await apiRequest.put<TEventMutationResponse>(
    API_ENDPOINTS.utils.eventBase,
    {
      ...payload.updates,
      _id: payload._id,
      circle_Id: activeCircleId,
    },
  );
  return data.event;
};

export const deleteEventFn = async (id: string): Promise<boolean> => {
  const { status } = await apiRequest.delete(
    `${API_ENDPOINTS.utils.eventBase}/${id}`,
  );
  return status === 200;
};

/**
 * Hook for fetching events.
 */
export const useGetEvents = (
  filters: TEventFilters,
  options: Omit<
    UseQueryOptions<
      TEventListResponse,
      Error,
      { count: number; events: TEvent[] }
    >,
    "queryKey" | "queryFn"
  > = {},
) =>
  useQuery({
    queryKey: eventQueryKeys.list(filters),
    queryFn: () => fetchEvents(filters),
    select: (data) => ({
      count: data.count ?? 0,
      events: data.events,
    }),
    ...options,
  });

export const useGetHighlightedEvents = (
  options: Omit<
    UseQueryOptions<TEvent[], Error, TEvent[]>,
    "queryKey" | "queryFn"
  > = {},
) =>
  useQuery({
    queryKey: eventQueryKeys.highlighted,
    queryFn: fetchHighlightedEvents,
    ...options,
  });

/**
 * Hook for fetching single event detail.
 */
export const useGetEventById = (
  id: string,
  options?: Omit<
    UseQueryOptions<
      TEvent,
      Error,
      TEvent,
      ReturnType<typeof eventQueryKeys.detail>
    >,
    "queryKey" | "queryFn"
  >,
) =>
  useQuery({
    queryKey: eventQueryKeys.detail(id),
    queryFn: () => fetchEventById(id),
    enabled: !!id,
    ...options,
  });

export const useCreateEvent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createEventFn,
    onSuccess: () => {
      createNotification({
        type: "success",
        title: "Event Created",
        text: "Your event has been successfully created!",
      });
      queryClient.invalidateQueries({ queryKey: ["events"] });
    },
  });
};

export const useUpdateEvent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateEventFn,
    onSuccess: (updatedEvent, variables) => {
      queryClient.setQueryData(
        eventQueryKeys.detail(variables._id),
        updatedEvent,
      );
      queryClient.invalidateQueries({ queryKey: ["events"] });
      createNotification({
        type: "success",
        title: "Event Updated",
        text: "Your event has been successfully updated!",
      });
    },
  });
};

export const useDeleteEvent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteEventFn,
    onSuccess: () => {
      createNotification({
        type: "success",
        title: "Event Deleted",
        text: "Event removed successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["events"] });
    },
  });
};
