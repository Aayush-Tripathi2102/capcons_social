import { fetchSelfProfile } from "@/hooks/api/profile/queries";
import { redirect } from "next/navigation";
import { STEPS_ORDER } from "./steps";

interface OnboardingGuardProps {
  children: React.ReactNode;
  step: number;
}

export default async function OnboardingGuard({
  children,
}: OnboardingGuardProps) {
  const profile  = await fetchSelfProfile();

  const onboardingStep = profile?.data?.onboarding_step ?? 0;


  console.log(`Onboarding Step:- ${onboardingStep}`);

  if(onboardingStep === 0) {
    redirect(STEPS_ORDER[1])
  }
  if(onboardingStep === 1) {
    redirect(STEPS_ORDER[3])
  }
  if(onboardingStep === 2) {
    redirect(STEPS_ORDER[1])
  }
  if(onboardingStep === 3) {
    redirect(STEPS_ORDER[4])
  }
  if(onboardingStep === 4) {
    redirect(STEPS_ORDER[5])
  }

  return children;
}
