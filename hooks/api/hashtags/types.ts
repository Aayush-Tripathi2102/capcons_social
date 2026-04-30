// hooks/api/hashtags/types.ts
import type { TApiBaseResponse } from "@/hooks/api/shared/types";

export type THashtag = {
  tags: string;
  total: number;
};

export type THashtagResponse = TApiBaseResponse & {
  data: THashtag[];
  totalHashtags: number;
};
