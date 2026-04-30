// hooks/api/members/queries.tsx
import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS } from "@/config/constants";
import { createNotification } from "@/components/notifications/notifications";
import type {
  TMembersResponse,
  TInviteMemberDTO,
  TFollwingResponse,
} from "./types";
import type { TApiBaseResponse } from "../shared/types";
import { profileQueryKeys, type TProfileResponse } from "../profile";
import { circleQueryKeys } from "../circles";
import { TCircleProfileBySlugResponse } from "../circles/types";

export const membersStandaloneKeys = {
  list: "circle-member-list",
  followersList: "followers-list",
  followingList: "following-list",
} as const;

export const membersQueryKeys = {
  list: (circleId: string, page: number, length: number) =>
    ["members", circleId, page, length] as const,
  followersList: (userId: string) =>
    [membersStandaloneKeys.followersList, userId] as const,
};

export const fetchMembers = async (
  circleId: string,
  page: number = 1,
  length: number = 16,
): Promise<TMembersResponse> => {
  const { data } = await apiRequest.get<TMembersResponse>(
    `${API_ENDPOINTS.circles.members(circleId)}?page=${String(
      page,
    )}&length=${String(length)}&excludeRole=6820a3722de8352cd46746ef`,
  );
  return data;
};

export const fetchFollowersList = async (
  userId: string,
): Promise<TFollwingResponse> => {
  const { data } = await apiRequest.get<TFollwingResponse>(
    `${API_ENDPOINTS.profile.following(userId)}`,
  );
  return data;
};

export const followUserFn = async ({
  userId,
  action,
}: {
  userId: string;
  action: string;
}) => {
  return await apiRequest.post(
    API_ENDPOINTS.profile.followToggle(userId, action),
  );
};

export const joinCircleFn = async (circleId: string) => {
  return await apiRequest.post(API_ENDPOINTS.circles.join(circleId));
};

export const leaveCircleFn = async (circleId: string) => {
  return await apiRequest.delete(API_ENDPOINTS.circles.leave(circleId));
};

export const inviteMemberFn = async (payload: {
  role_id: string;
  email: string;
}): Promise<TApiBaseResponse> => {
  const { data } = await apiRequest.put<TApiBaseResponse>(
    API_ENDPOINTS.auth.provision,
    payload,
  );
  return data;
};

export const useGetMembers = (
  circleId: string,
  page: number = 1,
  length: number = 16,
  options: Omit<
    UseQueryOptions<TMembersResponse, Error, TMembersResponse>,
    "queryKey" | "queryFn"
  > = {},
) => {
  return useQuery({
    queryKey: membersQueryKeys.list(circleId, page, length),
    queryFn: () => fetchMembers(circleId, page, length),
    enabled: !!circleId,
    placeholderData: keepPreviousData,
    ...options,
  });
};

export const useInviteMember = () => {
  return useMutation({
    mutationFn: inviteMemberFn,
    onSuccess: () => {
      createNotification({
        type: "success",
        title: "Member Invited",
        text: "Invitation sent successfully.",
      });
    },
  });
};

export const useFollowersList = (
  userId: string,
  options: Omit<
    UseQueryOptions<TFollwingResponse, Error, TFollwingResponse>,
    "queryKey" | "queryFn"
  > = {},
) => {
  return useQuery({
    queryKey: membersQueryKeys.followersList(userId),
    queryFn: () => fetchFollowersList(userId),
    enabled: !!userId,
    ...options,
  });
};

export const useFollowUser = ({ userslug }: { userslug: string }) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: followUserFn,
    onMutate: async ({ action }) => {
      await queryClient.cancelQueries({
        queryKey: profileQueryKeys.getBySlug(userslug),
      });

      const previousProfile = queryClient.getQueryData<TProfileResponse>(
        profileQueryKeys.getBySlug(userslug),
      );

      if (previousProfile) {
        queryClient.setQueryData<TProfileResponse>(
          profileQueryKeys.getBySlug(userslug),
          {
            ...previousProfile,
            data: {
              ...previousProfile.data,
              is_following: action === "follow",
              follower_count:
                action === "follow"
                  ? (previousProfile.data.follower_count || 0) + 1
                  : Math.max(0, (previousProfile.data.follower_count || 0) - 1),
            },
          },
        );
      }

      return { previousProfile };
    },
    onError: (err, newProfile, context) => {
      if (context?.previousProfile) {
        queryClient.setQueryData(
          profileQueryKeys.getBySlug(userslug),
          context.previousProfile,
        );
      }
      createNotification({
        type: "error",
        title: "Error",
        text: "Failed to update follow status.",
      });
    },
    onSuccess: (data, variables) => {
      createNotification({
        type: "success",
        title:
          variables.action === "follow" ? "User Followed" : "User Unfollowed",
        text:
          variables.action === "follow"
            ? "User followed successfully."
            : "User unfollowed successfully.",
      });
    },
  });
};

export const useJoinCircle = ({ circleId }: { circleId: string }) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => joinCircleFn(circleId),
    onMutate: async () => {
      const queryKey = circleQueryKeys.getProfileBySlug(circleId);
      await queryClient.cancelQueries({ queryKey });

      const previousProfile =
        queryClient.getQueryData<TCircleProfileBySlugResponse>(queryKey);

      if (previousProfile) {
        queryClient.setQueryData<TCircleProfileBySlugResponse>(queryKey, {
          ...previousProfile,
          data: {
            ...previousProfile.data,
            circle_request_status: 1, // StatusRequested
          },
        });
      }

      return { previousProfile };
    },
    onError: (err, _vars, context) => {
      if (context?.previousProfile) {
        queryClient.setQueryData(
          circleQueryKeys.getProfileBySlug(circleId),
          context.previousProfile,
        );
      }
      createNotification({
        type: "error",
        title: "Error",
        text: "Failed to join circle.",
      });
    },
    onSuccess: () => {
      createNotification({
        type: "success",
        title: "Circle Joined",
        text: "You have joined the circle successfully.",
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: circleQueryKeys.getProfileBySlug(circleId),
      });
    },
  });
};

export const useActionFollowAccordingToType = (
  params:
    | {
        type: "user";
        userslug: string;
        userId: string;
        action: "follow" | "unfollow";
      }
    | {
        type: "circle";
        circleId: string;
        circleSlug: string;
        action: "join" | "leave";
      },
) => {
  const { type, action } = params;
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => {
      if (type === "user") {
        return followUserFn({
          userId: params.userId,
          action,
        });
      } else {
        if (action === "join") {
          return joinCircleFn(params.circleId);
        } else {
          return leaveCircleFn(params.circleId);
        }
      }
    },
    onMutate: async () => {
      if (type === "user") {
        const userQueryKey = profileQueryKeys.getBySlug(params.userslug);
        await queryClient.cancelQueries({ queryKey: userQueryKey });

        const previousUserProfile =
          queryClient.getQueryData<TProfileResponse>(userQueryKey);

        if (previousUserProfile) {
          queryClient.setQueryData<TProfileResponse>(userQueryKey, {
            ...previousUserProfile,
            data: {
              ...previousUserProfile.data,
              is_following: action === "follow",
              follower_count:
                action === "follow"
                  ? (previousUserProfile.data.follower_count || 0) + 1
                  : Math.max(
                      0,
                      (previousUserProfile.data.follower_count || 0) - 1,
                    ),
            },
          });
        }

        return { previousUserProfile, previousCircleProfile: undefined, action };
      } else {
        const circleQueryKey = circleQueryKeys.getProfileBySlug(
          params.circleSlug,
        );
        const status = action === "join" ? 1 : action === "leave" ? 0 : 0;
        await queryClient.cancelQueries({ queryKey: circleQueryKey });

        const previousCircleProfile =
          queryClient.getQueryData<TCircleProfileBySlugResponse>(
            circleQueryKey,
          );

        if (previousCircleProfile) {
          queryClient.setQueryData<TCircleProfileBySlugResponse>(
            circleQueryKey,
            {
              ...previousCircleProfile,
              data: {
                ...previousCircleProfile.data,
                circle_request_status: status,
              },
            },
          );
        }

        return { previousUserProfile: undefined, previousCircleProfile, action };
      }
    },
    onError: (_err, _vars, context) => {
      if (type === "user" && context?.previousUserProfile) {
        queryClient.setQueryData(
          profileQueryKeys.getBySlug(params.userslug),
          context.previousUserProfile,
        );
      } else if (type === "circle" && context?.previousCircleProfile) {
        queryClient.setQueryData(
          circleQueryKeys.getProfileBySlug(params.circleSlug),
          context.previousCircleProfile,
        );
      }
      createNotification({
        type: "error",
        title: "Error",
        text: "Failed to perform action.",
      });
    },
    onSuccess: (_data, _vars, context) => {
      const firedAction = context?.action;
      const messages: Record<string, { title: string; text: string }> = {
        follow:   { title: "Success",   text: "User followed successfully." },
        unfollow: { title: "Unfollowed", text: "User unfollowed successfully." },
        join:     { title: "Success",   text: "Circle join request sent." },
        leave:    { title: "Left",      text: "You have left the circle successfully." },
      };
      const { title, text } = messages[firedAction ?? ""] ?? {
        title: "Done",
        text: "Action performed.",
      };
      createNotification({ type: "success", title, text });
    },
    // onSettled: () => {
    //   if (type === "user") {
    //     queryClient.invalidateQueries({
    //       queryKey: profileQueryKeys.getBySlug(params.userslug),
    //     });
    //   } else {
    //     queryClient.invalidateQueries({
    //       queryKey: circleQueryKeys.getProfileBySlug(params.circleSlug),
    //     });
    //   }
    // },
  });
};
