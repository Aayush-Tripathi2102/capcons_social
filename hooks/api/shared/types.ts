// hooks/api/shared/types.ts

/* -------------------------------------------------------------------------- */
/*                            Shared API Types                                */
/* -------------------------------------------------------------------------- */

export type TApiBaseResponse = {
  status: string | number;
  message: string;
};

export type TApiPaginationMeta = {
  page: number;
  total_pages: number;
};

export type TApiListResponse<TData> = TApiBaseResponse & {
  data: TData;
  meta?: TApiPaginationMeta;
};

// Generic infinite query page shape
export type TApiInfinitePage<TItem> = {
  items: TItem[];
  nextCursor?: string | number;
};
