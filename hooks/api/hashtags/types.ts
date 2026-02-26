// hooks/api/hashtags/types.ts
import type { TApiBaseResponse } from "@/hooks/api/shared/types";

export type THashtag = {
  tags: string;   // "#firstpost"
  total: number;  // usage count
};

export type THashtagResponse = TApiBaseResponse & {
  data: THashtag[];
  totalHashtags: number;
};
