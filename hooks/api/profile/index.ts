// hooks/api/profile/index.ts

export {
  useGetProfile,
  useUpdateProfile,
  profileStandaloneKeys,
  profileQueryKeys,
} from "./queries";

export type {
  TProfile,
  TProfileResponse,
  TProfileUI,
  TUpdatePfpDTO,
  TUpdateProfileDTO,
} from "./types";
