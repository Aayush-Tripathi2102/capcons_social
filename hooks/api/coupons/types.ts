// hooks/api/coupons/types.ts
import type { TApiBaseResponse } from "@/hooks/api/shared/types";

export interface TEligibleFilters {
  min_applicable_value: number;
  max_applicable_value: number;
  eligible_categories?: string[];
  eligible_products: string[] | null;
}

export interface TCouponDetails {
  value: number;
  discount: number;
  is_value: boolean;
  max_discount_value: number;
  eligible_filters: TEligibleFilters;
}

export interface TBuyXGetYDetails {
  buy_quantity: number;
  get_quantity: number;
  eligible_filters: TEligibleFilters;
}

export interface TPromo {
  _id: string;
  promo_id: string;
  promo_code: string;
  type: number;
  circle_id: string;
  is_active: boolean;
  coupon_details: TCouponDetails | null;
  buyXgetYDetails: TBuyXGetYDetails | null;
  start_date: string;
  created_at: string;
  end_date: string;
  allowed_users: string[] | null;
  claimed_users: string[] | null;
  terms_conditions: string[];
  last_updated_at: string;
  last_updated_terms_at: string;
}

export interface TGetPromosByCircleIdRequest {
  active?: "active" | "inactive";
  page?: number;
  length?: number;
  type?: string;
  is_active?: boolean;
  startDate?: string;
  endDate?: string;
  code?: string;
  sort?: "edited_recent" | "oldest" | "recent";
}

export interface TCreateCouponRequest {
  promo_code: string;
  is_discount_percent: boolean;
  discount_val: number;
  max_discount_value?: number;
  max_amount?: number;
  min_amount?: number;
  eligible_categories?: string[];
  eligible_products?: string[];
  start_time: string;
  end_time: string;
  allowed_users?: string[];
  terms_conditions?: string[];
}

export interface TCreateBuyXGetYRequest {
  promo_code: string;
  buy_quantity: number;
  get_quantity: number;
  eligible_categories?: string[];
  start_time: string;
  end_time: string;
  allowed_users?: string[];
  terms_conditions?: string[];
}

export interface TCouponsResponse extends TApiBaseResponse {
  data: {
    promos: TPromo[];
    total: number;
  };
}

export interface TGetPromoByIdSuccessResponse extends TApiBaseResponse {
  data: TPromo;
}

export interface TUpdatePromo {
  code: string;
  updateData: {
    is_active?: boolean;
    terms_conditions?: string[];
    start_date?: string;
    end_date?: string;
    allowed_users?: string[];
    claimed_users?: string[];
    buy_quantity?: number;
    get_quantity?: number;
    eligible_categories?: string[];
    is_discount_percent?: boolean;
    discount_val?: number;
    max_discount_value?: number;
    max_amount?: number;
    min_amount?: number;
    eligible_products?: string[];
  };
}
