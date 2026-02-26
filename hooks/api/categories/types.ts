// hooks/api/categories/types.ts
import type { TApiBaseResponse } from "@/hooks/api/shared/types";

export interface TSeo {
  title?: string;
  description?: string;
  tags?: string[] | null;
}

export interface TCategory {
  _id: string;
  name: string;
  title: string;
  slug: string;
  gender: "MEN" | "WOMEN";
  description: string;
  image_url: string;
  parent_category_slug: string;
  circle_name: string;
  circle_id: string;
  extra_fields: Record<string, unknown>;
  seo: TSeo;
  created_at: string;
  product_count?: number;
}

export interface TCategoriesResponse extends TApiBaseResponse {
  data: TCategory[];
  count: number;
}

export interface TCategoriesFilter {
  circleId: string;
  page?: number;
  length?: number;
  startDate?: string;
  endDate?: string;
  sort?: "alphabetical" | "created_recent" | null;
  gender?: "MEN" | "WOMEN";
  brand?: string;
  parent?: string;
  name?: string;
  isParent?: boolean;
  getProductInfo?: boolean;
}

export interface TUpdateCategoryDTO {
  title?: string;
  slug?: string;
  gender?: "MEN" | "WOMEN";
  description?: string;
  image_url?: string;
  parent_category_slug?: string;
  circle_id?: string;
  seo_title?: string;
  seo_desc?: string;
  seo_tags?: string[];
}
