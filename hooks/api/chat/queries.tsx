// hooks/api/feed/queries.tsx
import {
  InfiniteData,
  useMutation,
  useQuery,
  useQueryClient,
  useSuspenseInfiniteQuery,
} from "@tanstack/react-query";

import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS } from "@/config/constants";
import type { TApiBaseResponse } from "../shared/types";
import { TCreateDmPayload, TCreateDmResponse, TGetNonceResponse } from "./types";

/* -------------------------------------------------------------------------- */
/*                             Query Key Setup                                */
/* -------------------------------------------------------------------------- */

export const feedStandaloneKeys = {
  getNonce: "get-nonce",
  createDM: "create-dm",
  getWebsocketConnectUrl: "get-websocket-connect-url",
} as const;

export const feedQueryKeys = {
  getNonce: () => [feedStandaloneKeys.getNonce] as const,
  createDM: () => [feedStandaloneKeys.createDM] as const,
  getWebsocketConnectUrl: () => [feedStandaloneKeys.getWebsocketConnectUrl] as const,
};

/* -------------------------------------------------------------------------- */
/*                             Fetch Functions                                */
/* -------------------------------------------------------------------------- */

// export const fetchFeed = async (
//   page: number,
//   limit: number,
// ): Promise<TFeedResponse> => {
//   const { data } = await apiRequest.get<TFeedResponse>(
//     API_ENDPOINTS.feed.list(page, limit),
//   );
//   return data;
// };

// export const fetchCircleFeed = async (
//   page: number,
//   limit: number,
// ): Promise<TCircleFeedResponse> => {
//   const { data } = await apiRequest.get<TCircleFeedResponse>(
//     API_ENDPOINTS.feed.circleFeed(page, limit),
//   );
//   return data;
// };

// export const useGetPostsInfiniteForCircle = ({
//   filters,
//   circleId,
// }: {
//   filters?: TGetFeedDTO;
//   circleId: string;
// }) => {
//   const length = filters?.length ?? 10;

//   return useSuspenseInfiniteQuery({
//     queryKey: feedQueryKeys.getPostsByCircleId(circleId),
//     queryFn: ({ pageParam = 0 }) =>
//       fetchPostsByCircleId(circleId, pageParam as number, length),
//     initialPageParam: 0,
//     getNextPageParam: (lastPage, allPages) => {
//       if (!lastPage || !Array.isArray(lastPage.data)) return undefined;

//       const totalCount = lastPage.total ?? 0;
//       const fetchedCount = allPages.reduce(
//         (acc, p) => acc + (p.data?.length ?? 0),
//         0,
//       );

//       if (fetchedCount < totalCount) {
//         return allPages.length + 1;
//       }

//       return undefined;
//     },
//     select: (data) => ({
//       ...data,
//       pages: (data?.pages || []).map((page) => ({
//         ...page,
//         items: (page?.data || []).map(mapTPostToXPost),
//       })),
//     }),
//   });
// };

/* -------------------------------------------------------------------------- */
/*                           Mutation Functions                               */
/* -------------------------------------------------------------------------- */

export const createPostFn = async (): Promise<TGetNonceResponse> => {
  const { data } = await apiRequest.post<TGetNonceResponse>(
    API_ENDPOINTS.ws.nonce,
  );
  return data;
};

export const useGetNonce = () => {
  return useMutation({
    mutationKey: feedQueryKeys.getNonce(),
    mutationFn: createPostFn,
  });
};

// Create DM
export const createDM = async (
  payload: TCreateDmPayload,
): Promise<TCreateDmResponse> => {
  const { data } = await apiRequest.post<TCreateDmResponse>(
    API_ENDPOINTS.ws.createDM,
    payload,
  );
  return data;
};

export const useCreateDM = () => {
  return useMutation({
    mutationKey: feedQueryKeys.createDM(),
    mutationFn: createDM,
  });
};

// Websocket connect url
export const getWebsocketConnectUrl = async (
  nonce: string,
): Promise<TApiBaseResponse> => {
  const { data } = await apiRequest.get<TApiBaseResponse>(
    API_ENDPOINTS.ws.connect(nonce),
  );
  return data;
};

export const useGetWebsocketConnectUrl = () => {
  return useMutation({
    mutationKey: feedQueryKeys.getWebsocketConnectUrl(),
    mutationFn: getWebsocketConnectUrl,
  });
}