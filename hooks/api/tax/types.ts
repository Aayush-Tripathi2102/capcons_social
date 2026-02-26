// hooks/api/tax/types.ts
import type { TApiBaseResponse } from "@/hooks/api/shared/types";

export interface TTaxBracket {
  min_price: number;
  max_price: number;
  tax_value: number;
}

export interface THsnCode {
  _id: string;
  circle_id: string;
  hsn_code: string;
  tax_brackets: TTaxBracket[];
}

export interface THsnListResponse extends TApiBaseResponse {
  data: THsnCode[];
}

export interface TCreateHsnDTO {
  hsn_code: string;
  tax_brackets: TTaxBracket[];
}

export interface TUpdateHsnDTO {
  hsn_id: string;
  tax_brackets: TTaxBracket[];
}

export interface TSellerTaxInfo {
  tax_type: string;
  tax_value: number;
}

export interface TSellerTaxObject {
  state: string;
  address: string;
  tax_number: string;
  tax_info: TSellerTaxInfo[];
}

export interface TCreateSellerTaxConfigDTO {
  country: string;
  tax_objects: TSellerTaxObject[];
}

export interface TUpdateSellerTaxConfigDTO {
  id: string;
  tax_objects: TSellerTaxObject[];
}

export interface TSellerTaxConfig {
  _id: string;
  circle_id: string;
  country: string;
  country_code: string;
  tax_objects: TSellerTaxObject[];
  updated_at: string;
}

export interface TSellerTaxConfigListResponse extends TApiBaseResponse {
  data: TSellerTaxConfig[];
}
