import { OnboardingFormProvider } from "./_components/OnboardingFormContext";
import { OnboardingRouteGuard } from "./_components/guard";

export default function RegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <OnboardingFormProvider>
      <OnboardingRouteGuard>{children}</OnboardingRouteGuard>
    </OnboardingFormProvider>
  );
}
