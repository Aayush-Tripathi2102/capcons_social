// hooks/api/jobs/queries.tsx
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
import { localStorageService } from "@/lib/localStorage";
import type {
  TJobsListResponse,
  TJob,
  TJobFilters,
  TCreateJobDTO,
  TUpdateJobDTO,
} from "./types";
import type { TApiBaseResponse } from "../shared/types";

export const jobQueryKeys = {
  list: (circleId: string, filters: Partial<TJobFilters>) =>
    ["jobs", circleId, filters] as const,
  detail: (id: string, circleId: string) => ["job", id, circleId] as const,
};

export const fetchJobs = async (
  filters: TJobFilters,
): Promise<TJobsListResponse> => {
  const params = new URLSearchParams();
  if (filters.page) params.append("page", filters.page.toString());
  if (filters.length) params.append("length", filters.length.toString());
  if (filters.search) params.append("search", filters.search);
  if (filters.status) params.append("status", filters.status);
  if (filters.category) params.append("category", filters.category);
  if (filters.jobType) params.append("jobType", filters.jobType);
  if (filters.workMode) params.append("workMode", filters.workMode);
  if (filters.location) params.append("location", filters.location);
  if (filters.published) params.append("published", filters.published);

  const { data } = await apiRequest.get<TJobsListResponse>(
    `${API_ENDPOINTS.utils.jobs(filters.circleId)}&${params.toString()}`,
  );
  return data;
};

export const fetchJobById = async (id: string): Promise<TJob> => {
  const { data } = await apiRequest.get<{ details: { data: TJob } }>(
    API_ENDPOINTS.utils.jobBase,
    { params: { id } },
  );
  return data.details.data;
};

export const createJobFn = async (payload: TCreateJobDTO): Promise<TJob> => {
  const ActiveCircleId = localStorageService.getActiveWorkspaceId() ?? "";
  const { data } = await apiRequest.post<TJob>(API_ENDPOINTS.utils.jobBase, {
    ...payload,
    circleId: ActiveCircleId,
  });
  return data;
};

export const updateJobFn = async (
  id: string,
  payload: Partial<TCreateJobDTO>,
): Promise<TJob> => {
  const ActiveCircleId = localStorageService.getActiveWorkspaceId() ?? "";
  const { data } = await apiRequest.put<TJob>(
    API_ENDPOINTS.utils.jobDetail(id),
    {
      ...payload,
      circleId: ActiveCircleId,
    },
  );
  return data;
};

export const deleteJobFn = async (id: string): Promise<boolean> => {
  const { status } = await apiRequest.delete(API_ENDPOINTS.utils.jobDetail(id));
  return status === 200;
};

export const useGetJobs = (
  filters: TJobFilters,
  options: Omit<
    UseQueryOptions<TJobsListResponse, Error, { count: number; jobs: TJob[] }>,
    "queryKey" | "queryFn"
  > = {},
) => {
  return useQuery({
    queryKey: jobQueryKeys.list(filters.circleId, filters),
    queryFn: () => fetchJobs(filters),
    enabled: !!filters.circleId,
    placeholderData: keepPreviousData,
    select: (data) => ({
      count: data.count ?? 0,
      jobs: data.data,
    }),
    ...options,
  });
};

export const useGetJobById = (
  id: string,
  options: Omit<
    UseQueryOptions<TJob, Error, TJob>,
    "queryKey" | "queryFn"
  > = {},
) => {
  const ActiveCircleId = localStorageService.getActiveWorkspaceId() ?? "";
  return useQuery({
    queryKey: jobQueryKeys.detail(id, ActiveCircleId),
    queryFn: () => fetchJobById(id),
    enabled: !!id && !!ActiveCircleId,
    ...options,
  });
};

export const useCreateJob = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createJobFn,
    onSuccess: () => {
      createNotification({
        type: "success",
        title: "Job Created",
        text: "Your job has been successfully created!",
      });
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
    },
  });
};

export const useUpdateJob = () => {
  const queryClient = useQueryClient();
  const ActiveCircleId = localStorageService.getActiveWorkspaceId() ?? "";
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<TCreateJobDTO>;
    }) => updateJobFn(id, payload),
    onSuccess: (_, { id }) => {
      createNotification({
        type: "success",
        title: "Job Updated",
        text: "Your job has been successfully updated!",
      });
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({
        queryKey: jobQueryKeys.detail(id, ActiveCircleId),
      });
    },
  });
};

export const useDeleteJob = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteJobFn,
    onSuccess: () => {
      createNotification({
        type: "success",
        title: "Job Deleted",
        text: "Your job has been successfully deleted!",
      });
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
    },
  });
};
