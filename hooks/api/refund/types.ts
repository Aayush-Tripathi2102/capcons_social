// hooks/api/refund/types.ts
import type { TApiBaseResponse } from "@/hooks/api/shared/types";

export interface TRefundRequest {
  _id: string;
  orderId: string;
  suborderId: string;
  userId: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  amount: number;
  created_at: string;
}

export interface TRefundRequestDTO extends TApiBaseResponse {
  data: TRefundRequest[];
  count: number;
}

export interface TRefundMutationDTO {
  orderId: string;
  suborderId: string;
  amount: number;
  reason: string;
}

export interface TReturnRequestConcludeDTO {
  order_id: string;
  request_id: string;
  action: "approve" | "reject";
}
