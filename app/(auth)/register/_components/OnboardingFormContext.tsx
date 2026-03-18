"use client";

import React, { createContext, Suspense, useContext } from "react";
import useOnboardingForm from "./onboardingFormHook";

type OnboardingFormType = ReturnType<typeof useOnboardingForm>["form"];

const OnboardingFormContext = createContext<OnboardingFormType | null>(null);

export function OnboardingFormProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { form } = useOnboardingForm();

  return (
    <OnboardingFormContext.Provider value={form}>
      {children}
    </OnboardingFormContext.Provider>
  );
}

export function useOnboardingFormContext() {
  const ctx = useContext(OnboardingFormContext);

  if (!ctx) {
    throw new Error("useOnboardingFormContext must be inside provider");
  }

  return ctx;
}
