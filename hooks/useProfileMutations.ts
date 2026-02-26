"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { followUser, unfollowUser } from "@/lib/api/profile.api";
import { queryKeys } from "@/lib/query-keys";
import { toastManager } from "@/components/ui/toast";
import type { ProfileUser } from "@/lib/types/profile.types";

export function useFollowMutation(username: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, isFollowing }: { userId: string; isFollowing: boolean }) =>
      isFollowing ? unfollowUser(userId) : followUser(userId),

    // Optimistic update - zero useEffect
    onMutate: async ({ isFollowing }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.profile(username) });
      const previous = queryClient.getQueryData<ProfileUser>(queryKeys.profile(username));

      queryClient.setQueryData<ProfileUser>(queryKeys.profile(username), (old) =>
        old
          ? {
              ...old,
              isFollowedByViewer: !isFollowing,
              followersCount: isFollowing
                ? old.followersCount - 1
                : old.followersCount + 1,
            }
          : old,
      );
      return { previous };
    },

    onError: (err, variables, context) => {
      queryClient.setQueryData(queryKeys.profile(username), context?.previous);
      toastManager.add({ 
        title: "Error", 
        description: "Could not update follow state." 
      });
    },

    onSuccess: (_, { isFollowing }) => {
      toastManager.add({
        title: isFollowing ? "Unfollowed" : "Following",
      });
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.profile(username) });
    },
  });
}
