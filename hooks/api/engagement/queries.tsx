// hooks/api/engagement/queries.tsx
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
  useSuspenseInfiniteQuery,
  UseSuspenseQueryOptions,
} from "@tanstack/react-query";

import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS } from "@/config/constants";
import type { TApiBaseResponse } from "../shared/types";
import {
  TCommentResponse,
  TCreateCommentDTO,
  TDeleteCommentDTO,
  TGetCommentsDTO,
  TVotePollDTO,
  TVotePollResponse,
} from "./types";

/* -------------------------------------------------------------------------- */
/*                             Query Key Setup                                */
/* -------------------------------------------------------------------------- */

export const engagementStandaloneKeys = {
  all: "engagement",
  getCommentsInfinite: "comments-infinite",
} as const;

export const engagementQueryKeys = {
  getCommentsInfinite: (filters: Omit<TGetCommentsDTO, "page">) =>
    [engagementStandaloneKeys.getCommentsInfinite, filters] as const,
};

/* -------------------------------------------------------------------------- */
/*                             Fetch Functions                                */
/* -------------------------------------------------------------------------- */

export const fetchComments = async (
  targetId: string,
  targetType: string,
  page: number,
  length: number,
): Promise<TCommentResponse> => {
  const { data } = await apiRequest.get<TCommentResponse>(
    `${API_ENDPOINTS.engagement.getComments}?target_id=${targetId}&target_type=${targetType}&page=${page}&length=${length}`,
  );
  return data;
};

/* -------------------------------------------------------------------------- */
/*                              Query Hooks                                   */
/* -------------------------------------------------------------------------- */

export const useGetCommentsInfinite = (
  filters: Omit<TGetCommentsDTO, "page">,
) => {
  return useSuspenseInfiniteQuery({
    queryKey: engagementQueryKeys.getCommentsInfinite(filters),
    queryFn: ({ pageParam = 1 }) =>
      fetchComments(
        filters.targetId,
        filters.targetType,
        pageParam as number,
        filters.length || 10, // Default length
      ),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || !Array.isArray(lastPage.data)) return undefined;

      const totalCount = lastPage.count ?? 0;
      const fetchedCount = allPages.reduce(
        (acc, p) => acc + (p.data?.length ?? 0),
        0,
      );

      if (fetchedCount < totalCount) {
        return allPages.length + 1;
      }

      return undefined;
    },
  });
};

/* -------------------------------------------------------------------------- */
/*                           Mutation Functions                               */
/* -------------------------------------------------------------------------- */

export const createCommentFn = async (
  payload: TCreateCommentDTO,
): Promise<TApiBaseResponse> => {
  const { data } = await apiRequest.post<TApiBaseResponse>(
    API_ENDPOINTS.engagement.comment,
    payload,
  );
  return data;
};

export const deleteCommentFn = async (
  payload: TDeleteCommentDTO,
): Promise<TApiBaseResponse> => {
  const { data } = await apiRequest.delete<TApiBaseResponse>(
    API_ENDPOINTS.engagement.comment,
    { data: payload },
  );
  return data;
};

export const votePollFn = async (
  payload: TVotePollDTO,
): Promise<TVotePollResponse> => {
  // Mapping to backend expected field names
  const backendPayload = {
    postId: payload.poll_id,
    optionId: payload.option_id,
  };
  const { data } = await apiRequest.post<TVotePollResponse>(
    API_ENDPOINTS.feed.votePoll,
    backendPayload,
  );
  return data;
};

/* -------------------------------------------------------------------------- */
/*                             Mutation Hooks                                 */
/* -------------------------------------------------------------------------- */

export const useCreateComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCommentFn,
    onSuccess: async (_, variables) => {
      // Invalidate relevant comment thread
      await queryClient.invalidateQueries({
        queryKey: engagementQueryKeys.getCommentsInfinite({
          targetId: variables.target_id,
          targetType: variables.target_type,
          length: 10, // Default length
        }),
      });
    },
  });
};

export const useDeleteComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteCommentFn,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: [engagementStandaloneKeys.getCommentsInfinite],
      });
    },
  });
};

export const useVotePoll = () => {
  return useMutation({
    mutationFn: votePollFn,
  });
};
