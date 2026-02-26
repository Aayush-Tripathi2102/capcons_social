// hooks/api/onboarding/types.ts
import type { TApiBaseResponse } from "@/hooks/api/shared/types";

export type TInterest = {
  _id: string;
  name: string;
  slug: string;
  icon?: string;
};

export type TInterestResponse = TApiBaseResponse & {
  data: TInterest[];
};

export type TSaveInterestsDTO = {
  interests: string[];
};
