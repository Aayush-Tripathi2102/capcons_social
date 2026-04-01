export interface OnboardingStep {
  id: string;
  label: string;
  href: string;
  completed?: boolean;
}

export interface OnboardingChecklistProps {
  steps: OnboardingStep[];

  title?: string;
  titleEmoji?: string;
  ctaLabel?: string;
  dismissLabel?: string;

  backgroundImage?: string;

  completedIds?: string[];
  onStepToggle?: (id: string, nowCompleted: boolean) => void;

  defaultCompletedIds?: string[];

  onCtaClick?: (completedIds: string[]) => void;
  onDismiss?: () => void;
  onAllComplete?: () => void;

  className?: string;
}

export interface StepRowProps {
  step: OnboardingStep;
  completed: boolean;
  index: number;
  onToggle: (id: string) => void;
}
