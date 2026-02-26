// hooks/api/mention/types.ts
import type { TApiBaseResponse } from "@/hooks/api/shared/types";

export type TMentionUser = {
  _id: string;
  name: string;
  userslug: string;
  pfp_url: string;
};

export type TMentionResponse = TApiBaseResponse & {
  data: TMentionUser[];
};
