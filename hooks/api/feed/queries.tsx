// hooks/api/feed/queries.tsx
import {
  InfiniteData,
  useMutation,
  useQueryClient,
  useSuspenseInfiniteQuery,
  UseSuspenseQueryOptions,
} from "@tanstack/react-query";

import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS } from "@/config/constants";
import type { TApiBaseResponse } from "../shared/types";
import {
  TBookmarkFeedDTO,
  TCreatePostDTO,
  TFeedItem,
  TFeedResponse,
  TGetFeedDTO,
  TLikeFeedDTO,
} from "./types";

/* -------------------------------------------------------------------------- */
/*                             Query Key Setup                                */
/* -------------------------------------------------------------------------- */

export const feedStandaloneKeys = {
  all: "feeds",
  getList: "get-feeds",
  getInfinite: "feeds-infinite",
} as const;

export const feedQueryKeys = {
  getInfinite: (filters?: TGetFeedDTO) =>
    [feedStandaloneKeys.getInfinite, { ...filters }] as const,
};

/* -------------------------------------------------------------------------- */
/*                             Fetch Functions                                */
/* -------------------------------------------------------------------------- */

export const fetchFeed = async (
  page: number,
  limit: number,
): Promise<TFeedResponse> => {
  const { data } = await apiRequest.get<TFeedResponse>(
    API_ENDPOINTS.feed.list(page, limit),
  );
  return data;
};

/* -------------------------------------------------------------------------- */
/*                              Query Hooks                                   */
/* -------------------------------------------------------------------------- */

export const useGetFeedsInfinite = (filters?: TGetFeedDTO) => {
  const length = filters?.length ?? 10;

  return useSuspenseInfiniteQuery({
    queryKey: feedQueryKeys.getInfinite(filters),
    queryFn: ({ pageParam = 1 }) => fetchFeed(pageParam as number, length),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || !Array.isArray(lastPage.items)) return undefined;

      const totalCount = lastPage.total ?? 0;
      const fetchedCount = allPages.reduce(
        (acc, p) => acc + (p.items?.length ?? 0),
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

export const createPostFn = async (
  payload: TCreatePostDTO,
): Promise<TApiBaseResponse> => {
  const { data } = await apiRequest.post<TApiBaseResponse>(
    API_ENDPOINTS.feed.post,
    payload,
  );
  return data;
};

export const likeFeedFn = async (
  payload: TLikeFeedDTO,
): Promise<TApiBaseResponse> => {
  const { data } = await apiRequest.post<TApiBaseResponse>(
    API_ENDPOINTS.engagement.like,
    payload,
  );
  return data;
};

export const unlikeFeedFn = async (
  payload: TLikeFeedDTO,
): Promise<TApiBaseResponse> => {
  const { data } = await apiRequest.delete<TApiBaseResponse>(
    API_ENDPOINTS.engagement.unlike,
    { params: payload },
  );
  return data;
};

export const bookmarkFeedFn = async (
  payload: TBookmarkFeedDTO,
): Promise<TApiBaseResponse> => {
  const { data } = await apiRequest.post<TApiBaseResponse>(
    API_ENDPOINTS.engagement.bookmark(payload.source_id),
  );
  return data;
};

export const unbookmarkFeedFn = async (
  payload: TBookmarkFeedDTO,
): Promise<TApiBaseResponse> => {
  const { data } = await apiRequest.delete<TApiBaseResponse>(
    API_ENDPOINTS.engagement.unbookmark(payload.source_id),
  );
  return data;
};

/* -------------------------------------------------------------------------- */
/*                             Mutation Hooks                                 */
/* -------------------------------------------------------------------------- */

export const useCreatePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPostFn,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: [feedStandaloneKeys.getInfinite],
      });
    },
  });
};

export const useToggleLike = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (variables: TLikeFeedDTO & { isLiked: boolean }) =>
      variables.isLiked ? unlikeFeedFn(variables) : likeFeedFn(variables),
    onMutate: async (variables) => {
      await queryClient.cancelQueries({
        queryKey: [feedStandaloneKeys.getInfinite],
      });

      const previousFeeds = queryClient.getQueryData<
        InfiniteData<TFeedResponse>
      >([feedStandaloneKeys.getInfinite]);

      queryClient.setQueriesData<InfiniteData<TFeedResponse>>(
        { queryKey: [feedStandaloneKeys.getInfinite] },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              items: page.items.map((item) => {
                if (item.source_id !== variables.target_id) return item;
                const isLiked = !variables.isLiked;
                return {
                  ...item,
                  is_liked: isLiked,
                  likes_count: isLiked
                    ? item.likes_count + 1
                    : Math.max(0, item.likes_count - 1),
                };
              }),
            })),
          };
        },
      );

      return { previousFeeds };
    },
    onError: (_err, _vars, context) => {
      if (context?.previousFeeds) {
        queryClient.setQueryData(
          [feedStandaloneKeys.getInfinite],
          context.previousFeeds,
        );
      }
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({
        queryKey: [feedStandaloneKeys.getInfinite],
      });
    },
  });
};

export const useToggleBookmark = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (variables: TBookmarkFeedDTO & { isBookmarked: boolean }) =>
      variables.isBookmarked
        ? unbookmarkFeedFn(variables)
        : bookmarkFeedFn(variables),
    onMutate: async (variables) => {
      await queryClient.cancelQueries({
        queryKey: [feedStandaloneKeys.getInfinite],
      });

      const previousFeeds = queryClient.getQueryData<
        InfiniteData<TFeedResponse>
      >([feedStandaloneKeys.getInfinite]);

      queryClient.setQueriesData<InfiniteData<TFeedResponse>>(
        { queryKey: [feedStandaloneKeys.getInfinite] },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              items: page.items.map((item) => {
                if (item.source_id !== variables.source_id) return item;
                return {
                  ...item,
                  is_bookmarked: !variables.isBookmarked,
                };
              }),
            })),
          };
        },
      );

      return { previousFeeds };
    },
    onError: (_err, _vars, context) => {
      if (context?.previousFeeds) {
        queryClient.setQueryData(
          [feedStandaloneKeys.getInfinite],
          context.previousFeeds,
        );
      }
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({
        queryKey: [feedStandaloneKeys.getInfinite],
      });
    },
  });
};
