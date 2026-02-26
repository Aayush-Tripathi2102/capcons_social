// hooks/api/jobs/types.ts
import { z } from "zod";

export interface TJobTimings {
  start: string;
  end: string;
}

export interface TStatusEntry {
  status: "open" | "closed";
  updatedAt: string;
}

export interface TJob {
  _id: string;
  slug: string;
  title: string;
  location: string;
  jobType: string;
  workMode: string;
  jobTimings: TJobTimings;
  description: string;
  category: string;
  postedAt: string;
  scheduledAt?: string;
  status: TStatusEntry[];
  publish_status: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
}

export interface TJobsListResponse {
  count: number;
  data: TJob[];
  message: string;
}

export interface TJobFilters {
  circleId: string;
  page?: number;
  length?: number;
  search?: string;
  status?: string;
  category?: string;
  jobType?: string;
  workMode?: string;
  location?: string;
  published?: string;
}

export interface TCreateJobDTO {
  title: string;
  location: string;
  jobType: string;
  workMode: string;
  jobTimings: TJobTimings;
  description: string;
  category: string;
  publish_status: string;
  slug: string;
  seoTitle?: string;
  seoDescription?: string;
  keywords?: string[];
  circleId: string;
}

export interface TUpdateJobDTO extends Partial<TCreateJobDTO> {
  id: string;
}
