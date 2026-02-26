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
import type { TMembersResponse, TInviteMemberDTO } from "./types";
import type { TApiBaseResponse } from "../shared/types";

export const membersQueryKeys = {
  list: (circleId: string, page: number, length: number) =>
    ["members", circleId, page, length] as const,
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
