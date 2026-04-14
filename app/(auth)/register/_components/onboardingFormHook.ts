/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useForm } from "@tanstack/react-form";
import { multiStepRegisterSchema } from "./schema";
import {
  useChangeProfileImage,
  useGetProfile,
  useUpdadeStep1,
  useUpdadeStep2,
} from "@/hooks/api/profile/queries";
import { useMemo } from "react";
import { useRouter } from "next/navigation";

export default function useOnboardingForm() {
  const { data: onboardingData, isPending: isProfilePending } = useGetProfile();
  const { mutateAsync: updateStep1 } = useUpdadeStep1();
  const { mutateAsync: updateStep2 } = useUpdadeStep2();
  const { mutateAsync: updateProfilePicture } = useChangeProfileImage();
  const router = useRouter();

  const defaultValues = useMemo(
    () => ({
      // Step-1
      username: onboardingData?.username || "",
      pfp: onboardingData?.profile_picture || "",
      // Step -2
      dob: onboardingData?.dob || "",
      description: onboardingData?.bio || "",
      //   Step-3
      interests: onboardingData?.interests || [],
    }),
    [onboardingData],
  );

  const form = useForm({
    defaultValues: defaultValues,
    validators: {
      onChange: multiStepRegisterSchema as any,
      onSubmit: multiStepRegisterSchema as any,
    },
    onSubmit: async ({ value }) => {
      try {
        await updateStep1({
          description: value.description,
          username: value.username,
          dob: value.dob,
        });
        
        await updateStep2({
          interests: value.interests,
        });
        
        await updateProfilePicture({
          img_url: value.pfp,
        });

        router.push("/social");
      } catch (error) {
        console.error("Submit failed:", error);
      }
    },
    onSubmitInvalid: ({ formApi }) => {
      console.log("Form errors:", formApi.state.errorMap);
    },
  });

  return { form, onboardingData, isProfilePending };
}
