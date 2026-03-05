import type { TApiBaseResponse } from "@/hooks/api/shared/types";

export type TInterest = {
  _id: string;
  name: string;
  slug: string;
  parent_slug: string;
  type: string;
};

export type TInterestResponse = TApiBaseResponse & {
  interests: TInterest[];
  total: number;
};

export type TSaveInterestsDTO = {
  interests: string[];
};
