// hooks/api/exports/types.ts
export interface TOrderExcelExportPayload {
  start_time: string;
  end_time: string;
  user_mail: string;
  user_name: string;
  order_ids: string[];
  circle_id: string;
}

export interface TProductExcelExportPayload {
  email: string;
  username: string;
  circle_id: string;
}

export interface TPromoExcelExportPayload {
  useremail: string;
  username: string;
  circle_id: string;
}

export interface TExportResponse {
  message: string;
  status: string | number;
}
