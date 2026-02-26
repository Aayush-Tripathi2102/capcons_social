import {
  dashboardQueryKeys,
  fetchServerConfig,
} from "@/hooks/api/user/queries";
import { localStorageService } from "@/lib/localStorage";
import { useSuspenseQuery } from "@tanstack/react-query";

export const useOrganizationConfig = () => {
  return useSuspenseQuery({
    queryKey: dashboardQueryKeys.serverConfig(),
    queryFn: fetchServerConfig,
    select: (data) => {
      localStorageService.setActiveUserId(data.user_id);
      localStorageService.setActiveUserEmail(data.email);
      localStorageService.setActiveUserUsername(data.name);
      return data;
    },
  });
};
