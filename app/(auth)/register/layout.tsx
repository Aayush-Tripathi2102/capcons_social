import { OnboardingFormProvider } from "./_components/OnboardingFormContext";

export default function RegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <OnboardingFormProvider>{children}</OnboardingFormProvider>;
}
