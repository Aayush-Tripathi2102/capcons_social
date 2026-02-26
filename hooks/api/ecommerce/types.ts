// hooks/api/ecommerce/types.ts
import type { TApiBaseResponse } from "@/hooks/api/shared/types";

export interface TSeoData {
  title: string;
  description: string;
  keywords: string[];
  imageUrl: string;
}

export interface TRelatedProduct {
  slug: string;
  image: string;
}

export interface TExtraFields {
  dimension?: string;
  division?: string;
  ean?: string;
  material?: string;
  exclusive: boolean;
  [key: string]: any;
}

export interface TProductVariant {
  variant_id: string;
  price: number;
  offer_price: number;
  last_offer_price: number;
  discount: number;
  tax_rate: number;
  hsn_code: string;
  quantity: number;
  weight: number;
  weight_unit: string;
  on_hold: number;
  total_sold: number;
  extra_fields: any;
  attributes: Record<string, string>;
}

export interface TProduct {
  _id: string;
  article_code: string;
  circle_id: string;
  brand: string;
  category: string[];
  gender: string;
  title: string;
  slug: string;
  description: string;
  published: boolean;
  images: string[];
  requires_shipping: boolean;
  bestseller: boolean;
  exclusive: boolean;
  new_arrival: boolean;
  currency_code: string;
  related_products: TRelatedProduct[];
  variants: TProductVariant[];
  total_sold: number;
  total_quantity: number;
  created_at: string;
  last_edited_at: string;
  seo_data: TSeoData;
  extra_fields: TExtraFields;
}

export interface TProductFilters {
  page?: number | string;
  length?: number | string;
  sort?: string;
  search?: string;
  searchKey?: string;
  searchQuery?: string;
  minRange?: number | string;
  maxRange?: number | string;
  brand?: string;
  category?: string;
  articleCode?: string;
  title?: string;
  published?: boolean;
  bestseller?: boolean;
  exclusive?: boolean;
  new_arrival?: boolean;
}

export interface TProductListResponse extends TApiBaseResponse {
  data: {
    products: TProduct[];
  };
  meta?: {
    variantcount: number;
    count: number;
  };
}

export interface TProductDetailResponse extends TApiBaseResponse {
  data: TProduct;
}

export interface TBulkProductDTO {
  username: string;
  circle_id: string;
  zip_url: string;
  excel_url: string;
  useremail: string;
}

export interface TProductUpdateBools {
  circle_id: string;
  slug: string;
  bestseller?: boolean;
  published?: boolean;
  exclusive?: boolean;
  newarrival?: boolean;
}

export interface TUpdateProductVariantDTO {
  circle_id: string;
  updates: Record<string, {
    price?: number;
    offer_price?: number;
    discount?: number;
    quantity?: number;
    on_hold?: number;
  }>;
}

export interface TProductUI {
  id: string;
  productId: string;
  productName: string;
  articlecode: string;
  category: string[];
  slug: string;
  published: boolean;
  is_bestseller: boolean;
  total_sold: number;
  total_quantity: number;
  created_at: string;
  last_edited_at: string;
  brand: string;
  images: string[];
  gender: string;
  quantity: string;
  related_products: TRelatedProduct[];
  variants: TProductVariant[];
  extraData: TExtraFields;
  new_arrival: boolean;
  exclusive: boolean;
}
