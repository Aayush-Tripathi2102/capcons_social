// hooks/api/faq/types.ts
import type { TApiBaseResponse } from "@/hooks/api/shared/types";

export interface TFaq {
  _id: string;
  question: string;
  answer: string;
  category_id: string;
  enabled: boolean;
  created_at: string;
}

export type TFaqResponse = TApiBaseResponse & {
  data: TFaq[];
};

export interface TFaqCategory {
  _id: string;
  category: string;
  slug: string;
  description: string;
}

export type TFaqCategoryResponse = TApiBaseResponse & {
  data: TFaqCategory[];
};

export interface TFaqFilters {
  page?: number;
  length?: number;
  search?: string;
  category_id?: string;
  enabled?: boolean;
}
