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
import {
  TAuthorPostResponse,
  TBookmarkFeedDTO,
  TBookmarkResponse,
  TCreatePostDTO,
  TFeedResponse,
  TGetFeedDTO,
  TLikeFeedDTO,
  TPostResponse,
  TCirclePostResponse,
  TPost,
} from "./types";
import {
  XPostProps,
  PostMediaType,
  MediaImage,
  MediaVideo,
  MediaAudio,
  MediaDoc,
} from "@/components/posts/_components/type";
import { getMediaType } from "./getMediaType";

/* -------------------------------------------------------------------------- */
/*                             Query Key Setup                                */
/* -------------------------------------------------------------------------- */

export const feedStandaloneKeys = {
  all: "feeds",
  getList: "get-feeds",
  getInfinite: "feeds-infinite",
  getPostById: "get-post-by-id",
  getPostsByAuthorId: "get-posts-by-author-id",
  getBookmarks: "get-bookmarks",
  getPostsByCircleId: "get-posts-by-circle-id",
} as const;

export const feedQueryKeys = {
  getInfinite: (filters?: TGetFeedDTO) =>
    [feedStandaloneKeys.getInfinite, { ...filters }] as const,
  getPostById: (id: string) =>
    [feedStandaloneKeys.getPostById, { id }] as const,
  getPostsByAuthorId: (id: string) =>
    [feedStandaloneKeys.getPostsByAuthorId, { id }] as const,
  getBookmarks: () =>
    [feedStandaloneKeys.getBookmarks] as const,
  getPostsByCircleId: (id: string) =>
    [feedStandaloneKeys.getPostsByCircleId, { id }] as const,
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

export const fetchPostById = async (id: string): Promise<TPostResponse> => {
  const { data } = await apiRequest.get<TPostResponse>(
    API_ENDPOINTS.feed.post(id),
  );
  return data;
};

export const fetchPostsByAuthorId = async (
  id: string,
  page: number,
  limit: number,
): Promise<TAuthorPostResponse> => {
  const { data } = await apiRequest.get<TAuthorPostResponse>(
    API_ENDPOINTS.feed.postsByAuthorId(id, page, limit, true),
  );
  return data;
};

export const fetchPostsByCircleId = async (
  id: string,
  page: number,
  limit: number,
): Promise<TAuthorPostResponse> => {
  const { data } = await apiRequest.get<TCirclePostResponse>(
    API_ENDPOINTS.feed.postByCircleId(id, page, limit),
  );
  return {
    data: data.posts,
    total: data.count,
    message: data.message,
  };
};

export const fetchBookmarks = async (): Promise<TBookmarkResponse> => {
  const { data } = await apiRequest.get<TBookmarkResponse>(
    API_ENDPOINTS.feed.bookmarks,
  );
  return data;
};

/* -------------------------------------------------------------------------- */
/*                              Query Hooks                                   */
/* -------------------------------------------------------------------------- */



export const useGetPostsInfiniteForCircle = ({
  filters,
  circleId,
}: {
  filters?: TGetFeedDTO;
  circleId: string;
}) => {
  const length = filters?.length ?? 10;

  return useSuspenseInfiniteQuery({
    queryKey: feedQueryKeys.getPostsByCircleId(circleId),
    queryFn: ({ pageParam = 0 }) =>
      fetchPostsByCircleId(circleId, pageParam as number, length),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || !Array.isArray(lastPage.data)) return undefined;

      const totalCount = lastPage.total ?? 0;
      const fetchedCount = allPages.reduce(
        (acc, p) => acc + (p.data?.length ?? 0),
        0,
      );

      if (fetchedCount < totalCount) {
        return allPages.length + 1;
      }


      return undefined;
    },
    select: (data) => ({
      ...data,
      pages: data.pages.map((page) => ({
        ...page,
        items: page.data.map((item): XPostProps["data"] => {
          const text = item.content || "";
          const mediaArray: string[] = item.object_links || [];

          let mType: PostMediaType | undefined = undefined;
          let mObj: XPostProps["data"]["media"] = undefined;

          if (mediaArray && mediaArray.length > 0) {
            const firstType = getMediaType(mediaArray[0]);

            if (firstType === "video") {
              mType = mediaArray.length > 1 ? "videos" : "video";
              mObj = {
                videos: mediaArray.map((url) => ({ url }) as MediaVideo),
              };
            } else if (firstType === "audio") {
              mType = "audio";
              mObj = { audio: { url: mediaArray[0] } as MediaAudio };
            } else if (firstType === "doc") {
              mType = "doc";
              mObj = {
                doc: {
                  url: mediaArray[0],
                  name: mediaArray[0].split("/").pop() || "Document",
                } as MediaDoc,
              };
            } else {
              mType = mediaArray.length > 1 ? "gallery" : "image";
              mObj = {
                images: mediaArray.map((url) => ({ url }) as MediaImage),
              };
            }
          }

          if (item.is_poll) {
            mType = "poll";
            if (item.poll) {
              mObj = {
                poll: {
                  options:
                    item.poll.options?.map((o) => ({
                      id: o.id,
                      name: o.text || "",
                      votes: o.votes || 0,
                    })) || [],
                  isVoted: item.is_voted,
                  votedOptionId: item.vote_option_id,
                },
              };
            }
          }

          return {
            id: item._id,
            sourceType: "post",
            authorId: item.author_id,
            isLiked: false,
            isBookmarked: item.is_bookmarked,
            isPoll: item.is_poll,
            isVoted: item.is_voted,
            voteOptionId: item.vote_option_id,
            mentions: item.mentions,
            author: item.author_name || "Unknown User",
            username: item.author_slug || "unknown",
            avatar: item.author_pfp,
            content: text,
            time: item.created_at || "",
            likes: item.likes?.toString(),
            replies: "0",
            resharePid: item.reshare_pid,
            retweets: item.shares?.toString(),
            isRetweeted:
              !item.reshare_pid ||
              item.reshare_pid === "000000000000000000000000"
                ? false
                : true,
            views: "0",
            verified: true,
            verifiedType: "blue",
            mediaType: mType,
            media: mObj,
            pinned: false,
            promoted: false,
            sensitive: false,
            labels: item.tags,
            bookmarks: item.is_bookmarked ? "1" : "0",
            object_links: item.object_links,
          };
        }),
      })),
    }),
  });
};


export const useGetPostsInfiniteForAuthor = ({
  filters,
  authorId,
}: {
  filters?: TGetFeedDTO;
  authorId: string;
}) => {
  const length = filters?.length ?? 10;

  return useSuspenseInfiniteQuery({
    queryKey: feedQueryKeys.getPostsByAuthorId(authorId),
    queryFn: ({ pageParam = 0 }) =>
      fetchPostsByAuthorId(authorId, pageParam as number, length),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || !Array.isArray(lastPage.data)) return undefined;

      const totalCount = lastPage.total ?? 0;
      const fetchedCount = allPages.reduce(
        (acc, p) => acc + (p.data?.length ?? 0),
        0,
      );


      if (fetchedCount < totalCount) {
        return allPages.length + 1;
      }


      return undefined;
    },
    select: (data) => ({
      ...data,
      pages: data.pages.map((page) => ({
        ...page,
        items: page.data.map((item): XPostProps["data"] => {
          const text = item.content || "";
          const mediaArray: string[] = item.object_links || [];

          let mType: PostMediaType | undefined = undefined;
          let mObj: XPostProps["data"]["media"] = undefined;

          if (mediaArray && mediaArray.length > 0) {
            const firstType = getMediaType(mediaArray[0]);

            if (firstType === "video") {
              mType = mediaArray.length > 1 ? "videos" : "video";
              mObj = {
                videos: mediaArray.map((url) => ({ url }) as MediaVideo),
              };
            } else if (firstType === "audio") {
              mType = "audio";
              mObj = { audio: { url: mediaArray[0] } as MediaAudio };
            } else if (firstType === "doc") {
              mType = "doc";
              mObj = {
                doc: {
                  url: mediaArray[0],
                  name: mediaArray[0].split("/").pop() || "Document",
                } as MediaDoc,
              };
            } else {
              mType = mediaArray.length > 1 ? "gallery" : "image";
              mObj = {
                images: mediaArray.map((url) => ({ url }) as MediaImage),
              };
            }
          }

          if (item.is_poll) {
            mType = "poll";
            if (item.poll) {
              mObj = {
                poll: {
                  options:
                    item.poll.options?.map((o) => ({
                      id: o.id,
                      name: o.text || "",
                      votes: o.votes || 0,
                    })) || [],
                  isVoted: item.is_voted,
                  votedOptionId: item.vote_option_id,
                },
              };
            }
          }

          return {
            id: item._id,
            sourceType: "post",
            authorId: item.author_id,
            isLiked: false,
            isBookmarked: item.is_bookmarked,
            isPoll: item.is_poll,
            isVoted: item.is_voted,
            voteOptionId: item.vote_option_id,
            mentions: item.mentions,
            author: item.author_name || "Unknown User",
            username: item.author_slug || "unknown",
            avatar: item.author_pfp,
            content: text,
            time: item.created_at || "",
            likes: item.likes?.toString(),
            replies: "0",
            resharePid: item.reshare_pid,
            retweets: item.shares?.toString(),
            isRetweeted:
              !item.reshare_pid ||
              item.reshare_pid === "000000000000000000000000"
                ? false
                : true,
            views: "0",
            verified: true,
            verifiedType: "blue",
            mediaType: mType,
            media: mObj,
            pinned: false,
            promoted: false,
            sensitive: false,
            labels: item.tags,
            bookmarks: item.is_bookmarked ? "1" : "0",
            object_links: item.object_links,
          };
        }),
      })),
    }),
  });
};

export const useGetPostsInfiniteForProfile = (
  id: string,
  type: "user" | "circle",
  filters?: TGetFeedDTO,
) => {
  const length = filters?.length ?? 10;

  return useSuspenseInfiniteQuery({
    queryKey: type === "user" ? feedQueryKeys.getPostsByAuthorId(id) : feedQueryKeys.getPostsByCircleId(id),
    queryFn: ({ pageParam = 0 }) =>
      type === "user"
        ? fetchPostsByAuthorId(id, pageParam as number, length)
        : fetchPostsByCircleId(id, pageParam as number, length),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const items = lastPage.data;
      if (!lastPage || !Array.isArray(items)) return undefined;

      const totalCount = lastPage.total ?? 0;
      const fetchedCount = allPages.reduce(
        (acc, p) => acc + (p.data?.length ?? 0),
        0,
      );

      if (fetchedCount < totalCount) {
        return allPages.length + 1;
      }

      return undefined;
    },
    select: (data) => ({
      ...data,
      pages: data.pages.map((page) => {
        const sourceItems = page.data;
        return {
          ...page,
          items: (sourceItems || []).map((item: TPost): XPostProps["data"] => {
            const text = item.content || "";
            const mediaArray: string[] = item.object_links || [];

            let mType: PostMediaType | undefined = undefined;
            let mObj: XPostProps["data"]["media"] = undefined;

            if (mediaArray && mediaArray.length > 0) {
              const firstType = getMediaType(mediaArray[0]);

              if (firstType === "video") {
                mType = mediaArray.length > 1 ? "videos" : "video";
                mObj = {
                  videos: mediaArray.map((url) => ({ url }) as MediaVideo),
                };
              } else if (firstType === "audio") {
                mType = "audio";
                mObj = { audio: { url: mediaArray[0] } as MediaAudio };
              } else if (firstType === "doc") {
                mType = "doc";
                mObj = {
                  doc: {
                    url: mediaArray[0],
                    name: mediaArray[0].split("/").pop() || "Document",
                  } as MediaDoc,
                };
              } else {
                mType = mediaArray.length > 1 ? "gallery" : "image";
                mObj = {
                  images: mediaArray.map((url) => ({ url }) as MediaImage),
                };
              }
            }

            if (item.is_poll) {
              mType = "poll";
              if (item.poll) {
                mObj = {
                  poll: {
                    options:
                      item.poll.options?.map((o) => ({
                        id: o.id,
                        name: o.text || "",
                        votes: o.votes || 0,
                      })) || [],
                    isVoted: item.is_voted,
                    votedOptionId: item.vote_option_id,
                  },
                };
              }
            }

            return {
              id: item._id,
              sourceType: "post",
              authorId: item.author_id,
              isLiked: false,
              isBookmarked: item.is_bookmarked,
              isPoll: item.is_poll,
              isVoted: item.is_voted,
              voteOptionId: item.vote_option_id,
              mentions: item.mentions,
              author: item.author_name || "Unknown User",
              username: item.author_slug || "unknown",
              avatar: item.author_pfp,
              content: text,
              time: item.created_at || "",
              likes: item.likes?.toString(),
              replies: "0",
              resharePid: item.reshare_pid,
              retweets: item.shares?.toString(),
              isRetweeted:
                !item.reshare_pid ||
                item.reshare_pid === "000000000000000000000000"
                  ? false
                  : true,
              views: "0",
              verified: true,
              verifiedType: "blue",
              mediaType: mType,
              media: mObj,
              pinned: false,
              promoted: false,
              sensitive: false,
              labels: item.tags,
              bookmarks: item.is_bookmarked ? "1" : "0",
              object_links: item.object_links,
            };
          }),
        };
      }),
    }),
  });
};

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
    select: (data) => ({
      ...data,
      pages: data.pages.map((page) => ({
        ...page,
        items: page.items.map((item): XPostProps["data"] => {
          const contentObj = item.content;
          let text = "";
          let mediaArray: string[] = [];

          if (!contentObj)
            return {
              id: item.source_id,
              sourceType: item.source_type,
            } as XPostProps["data"];

          if ("content" in contentObj) text = contentObj.content || "";
          else if ("description" in contentObj)
            text = contentObj.description || "";
          else if ("details" in contentObj) text = contentObj.details || "";

          if ("object_links" in contentObj && contentObj.object_links)
            mediaArray = contentObj.object_links;
          else if ("images" in contentObj && contentObj.images)
            mediaArray = contentObj.images;
          else if ("cover_image" in contentObj && contentObj.cover_image)
            mediaArray = [contentObj.cover_image];

          let mType: PostMediaType | undefined = undefined;
          let mObj: XPostProps["data"]["media"] = undefined;

          if (mediaArray && mediaArray.length > 0) {
            const firstType = getMediaType(mediaArray[0]);

            if (firstType === "video") {
              mType = mediaArray.length > 1 ? "videos" : "video";
              mObj = {
                videos: mediaArray.map((url) => ({ url }) as MediaVideo),
              };
            } else if (firstType === "audio") {
              mType = "audio";
              mObj = { audio: { url: mediaArray[0] } as MediaAudio };
            } else if (firstType === "doc") {
              mType = "doc";
              mObj = {
                doc: {
                  url: mediaArray[0],
                  name: mediaArray[0].split("/").pop() || "Document",
                } as MediaDoc,
              };
            } else {
              mType = mediaArray.length > 1 ? "gallery" : "image";
              mObj = {
                images: mediaArray.map((url) => ({ url }) as MediaImage),
              };
            }
          }
          if (contentObj.is_poll) {
            mType = "poll";
            if (contentObj.poll) {
              mObj = {
                poll: {
                  options:
                    contentObj.poll.options?.map((o) => ({
                      id: o.id,
                      name: o.text || "",
                      votes: o.votes || 0,
                    })) || [],
                  isVoted: contentObj.is_voted,
                  votedOptionId: contentObj.vote_option_id,
                },
              };
            }
          }

          return {
            id: item.source_id,
            sourceType: item.source_type,
            isLiked: item.is_liked,
            isBookmarked: item.content.is_bookmarked,
            isPoll: contentObj.is_poll,
            isVoted: contentObj.is_voted,
            voteOptionId: contentObj.vote_option_id,
            mentions: contentObj.mentions,
            author: contentObj.author_name || "Unknown User",
            authorId: item.author_id,
            username: contentObj.author_slug || "unknown",
            avatar: contentObj.author_pfp,
            content: text,
            time: item?.created_at,
            likes: item?.likes_count?.toString(),
            replies: item?.comment_count?.toString(),
            resharePid: item?.content?.reshare_pid,
            retweets: item?.shares?.toString(),
            isRetweeted:
              !item?.content?.reshare_pid ||
              item?.content?.reshare_pid === "000000000000000000000000"
                ? false
                : true,
            labels: item?.content?.tags,
            views: "0",
            verified: true,
            verifiedType: "blue",
            mediaType: mType,
            media: mObj,
            pinned: false,
            promoted: false,
            sensitive: false,
            bookmarks: item.content.is_bookmarked ? "1" : "0",
            object_links: item?.content?.object_links,
          };
        }),
      })),
    }),
  });
};

export const useGetPostById = ({
  id,
  enabled,
}: {
  id: string;
  enabled?: boolean;
}) => {
  return useQuery({
    queryKey: feedQueryKeys.getPostById(id),
    queryFn: () => {
      return fetchPostById(id);
    },
    select: (response): XPostProps["data"] => {
      const item = response?.data;
      if (!item) return {} as XPostProps["data"];

      const text = item.content || "";
      const mediaArray: string[] = item.object_links || [];

      let mType: PostMediaType | undefined = undefined;
      let mObj: XPostProps["data"]["media"] = undefined;

      if (mediaArray && mediaArray.length > 0) {
        const firstType = getMediaType(mediaArray[0]);

        if (firstType === "video") {
          mType = mediaArray.length > 1 ? "videos" : "video";
          mObj = {
            videos: mediaArray.map((url) => ({ url }) as MediaVideo),
          };
        } else if (firstType === "audio") {
          mType = "audio";
          mObj = { audio: { url: mediaArray[0] } as MediaAudio };
        } else if (firstType === "doc") {
          mType = "doc";
          mObj = {
            doc: {
              url: mediaArray[0],
              name: mediaArray[0].split("/").pop() || "Document",
            } as MediaDoc,
          };
        } else {
          mType = mediaArray.length > 1 ? "gallery" : "image";
          mObj = {
            images: mediaArray.map((url) => ({ url }) as MediaImage),
          };
        }
      }

      if (item.is_poll) {
        mType = "poll";
        if (item.poll) {
          mObj = {
            poll: {
              options:
                item.poll.options?.map((o) => ({
                  id: o.id,
                  name: o.text || "",
                  votes: o.votes || 0,
                })) || [],
              isVoted: item.is_voted,
              votedOptionId: item.vote_option_id,
            },
          };
        }
      }

      return {
        id: item._id,
        sourceType: "post",
        authorId: item.author_id,
        isLiked: false,
        isBookmarked: item.is_bookmarked,
        isPoll: item.is_poll,
        isVoted: item.is_voted,
        voteOptionId: item.vote_option_id,
        mentions: item.mentions,
        author: item.author_name || "Unknown User",
        username: item.author_slug || "unknown",
        avatar: item.author_pfp,
        content: text,
        time: item.created_at
          ? new Date(item.created_at).toLocaleDateString()
          : "",
        likes: item.likes?.toString(),
        replies: "0",
        resharePid: item.reshare_pid,
        retweets: item.shares?.toString(),
        isRetweeted:
          !item.reshare_pid || item.reshare_pid === "000000000000000000000000"
            ? false
            : true,
        views: "0",
        verified: true,
        verifiedType: "blue",
        mediaType: mType,
        media: mObj,
        pinned: false,
        promoted: false,
        sensitive: false,
        labels: item.tags,
        bookmarks: item.is_bookmarked ? "1" : "0",
      };
    },
    enabled,
  });
};

/* -------------------------------------------------------------------------- */
/*                           Mutation Functions                               */
/* -------------------------------------------------------------------------- */

export const createPostFn = async (
  payload: TCreatePostDTO,
): Promise<TApiBaseResponse> => {
  const { data } = await apiRequest.post<TApiBaseResponse>(
    API_ENDPOINTS.feed.post(),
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
    API_ENDPOINTS.engagement.like,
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
    API_ENDPOINTS.engagement.bookmark(payload.source_id),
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
        queryKey: [feedStandaloneKeys.getPostsByAuthorId],
      });
    },
  });
};

export const useToggleLike = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (variables: TLikeFeedDTO & { isLiked: boolean }) =>
      variables.isLiked ? unlikeFeedFn(variables) : likeFeedFn(variables),
    meta: {
      disableGlobalErrorToast: true,
    },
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

export const useGetBookmarks = () => {
  return useQuery({
    queryKey: feedQueryKeys.getBookmarks(),
    queryFn: fetchBookmarks,
    select: (data): XPostProps["data"][] => data.data.map((item): XPostProps["data"] => {
      const text = item.content || "";
      const post = item;

      const mediaArray: string[] = post.object_links || [];

      let mType: PostMediaType | undefined = undefined;
      let mObj: XPostProps["data"]["media"] = undefined;

      if (mediaArray.length > 0) {
        const firstType = getMediaType(mediaArray[0]);

        if (firstType === "video") {
          mType = mediaArray.length > 1 ? "videos" : "video";
          mObj = { videos: mediaArray.map((url) => ({ url }) as MediaVideo) };
        } else if (firstType === "audio") {
          mType = "audio";
          mObj = { audio: { url: mediaArray[0] } as MediaAudio };
        } else if (firstType === "doc") {
          mType = "doc";
          mObj = {
            doc: {
              url: mediaArray[0],
              name: mediaArray[0].split("/").pop() || "Document",
            } as MediaDoc,
          };
        } else {
          mType = mediaArray.length > 1 ? "gallery" : "image";
          mObj = { images: mediaArray.map((url) => ({ url }) as MediaImage) };
        }
      }

      if (post.is_poll && post.poll) {
        mType = "poll";
        mObj = {
          poll: {
            options:
              post.poll.options?.map((o) => ({
                id: o.id,
                name: o.text || "",
                votes: o.votes || 0,
              })) || [],
            isVoted: post.is_voted,
            votedOptionId: post.vote_option_id,
          },
        };
      }

      return {
        id: post._id,
        sourceType: "post",
        authorId: post.author_id,
        isLiked: false,
        isBookmarked: post.is_bookmarked,
        isPoll: post.is_poll,
        isVoted: post.is_voted,
        voteOptionId: post.vote_option_id,
        mentions: post.mentions,
        author: post.author_name || "Unknown User",
        username: post.author_slug || "unknown",
        avatar: post.author_pfp,
        content: text,
        time: post.created_at || "",
        likes: post.likes?.toString(),
        replies: "0",
        resharePid: post.reshare_pid,
        retweets: post.shares?.toString(),
        isRetweeted:
          !post.reshare_pid || post.reshare_pid === "000000000000000000000000"
            ? false
            : true,
        views: "0",
        verified: true,
        verifiedType: "blue",
        mediaType: mType,
        media: mObj,
        pinned: false,
        promoted: false,
        sensitive: false,
        labels: post.tags,
        bookmarks: post.is_bookmarked ? "1" : "0",
        object_links: post.object_links,
      };
    }),
  });
};
