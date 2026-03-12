"use client";

import { Suspense, useState } from "react";
import { useTransition } from "react";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import { useGetInterests, useSaveInterests } from "@/hooks/api/onboarding";
import type { TInterest } from "@/hooks/api/onboarding/types";
import { StorytaleLogo } from "@/components/auth/login/storytale-logo";
import { InterestChipGroup } from "@/components/InterestChips";
import { Skeleton } from "@/components/ui/skeleton";
import useOnboardingForm from "../_components/onboardingFormHook";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import InviteCard from "../_components/InviteCard";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { useOnboardingFormContext } from "../_components/OnboardingFormContext";

const MIN_INTERESTS = 5;
const MAX_INTERESTS = 10;

const interestsSchema = z.object({
  interests: z
    .array(z.string())
    .min(MIN_INTERESTS, `Pick at least ${MIN_INTERESTS} interests`)
    .max(MAX_INTERESTS, `You can select up to ${MAX_INTERESTS} interests`),
});

type InterestsFormValues = z.infer<typeof interestsSchema>;

function InterestSelectionForm() {
  const { data } = useGetInterests(64);
  const { mutateAsync: saveInterests, isPending: isSavePending } =
    useSaveInterests();
  const [isPending, startTransition] = useTransition();
  const form = useOnboardingFormContext();

  // const form = useForm({
  //   defaultValues: {
  //     interests: [] as string[],
  //   } as InterestsFormValues,
  //   validators: {
  //     onSubmit: interestsSchema,
  //   },
  //   onSubmit: ({ value }) => {
  //     startTransition(async () => {
  //       try {
  //         await saveInterests({
  //           interests: value.interests,
  //         });
  //         //   redirect or next step after save
  //       } catch (error: any) {
  //         console.error(
  //           "Failed to save interests:",
  //           error.response?.data || error.message,
  //         );
  //       }
  //     });
  //   },
  // });

  const interests: TInterest[] = data?.interests ?? [];

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
      className="flex flex-col gap-5"
      noValidate
    >
      <form.Field name="interests">
        {(field) => {
          const isInvalid =
            (field.state.meta.isTouched || form.state.isSubmitted) &&
            field.state.meta.errors.length > 0;

          const selectedCount = field.state.value.length;

          return (
            <Field data-invalid={isInvalid} className="flex flex-col gap-3">
              <div className="flex items-center w-full justify-center">
                <p className="text-xs text-center text-muted-foreground mr-1">
                  Select at least{" "}
                  <span className="font-medium text-foreground">
                    {MIN_INTERESTS}
                  </span>{" "}
                  interests
                </p>
                <span
                  className={
                    selectedCount >= MIN_INTERESTS
                      ? "text-xs font-medium text-primary"
                      : "text-xs text-muted-foreground"
                  }
                >
                  {selectedCount}/{MAX_INTERESTS}
                </span>
              </div>

              <InterestChipGroup
                interests={interests}
                value={field.state.value}
                onChange={(slugs) => field.handleChange(slugs)}
                min={MIN_INTERESTS}
                max={MAX_INTERESTS}
                aria-invalid={isInvalid ? "true" : undefined}
              />

              {isInvalid && (
                <FieldError>
                  {typeof field.state.meta.errors[0]?.message === "string"
                    ? field.state.meta.errors[0]?.message
                    : `Please select at least ${MIN_INTERESTS} interests`}
                </FieldError>
              )}
            </Field>
          );
        }}
      </form.Field>

      {/* <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting]}>
        {([canSubmit, isSubmitting]) => ( */}
      <Button
        type="submit"
        // disabled={!canSubmit || isSubmitting || isPending || isSavePending}
        className="text-white"
      >
        {/* {(isPending || isSubmitting) && <Spinner />}{" "} */}
        Continue
      </Button>
      {/* )}
      </form.Subscribe> */}
    </form>
  );
}

function InterestSkeletonWhenFetching() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {Array.from({ length: 18 }).map((_, i) => (
        <Skeleton
          key={i}
          className="h-8 rounded-full"
          style={{ width: `${70 + (i % 5) * 18}px` }}
        />
      ))}
    </div>
  );
}

export default function InterestSelectionPage() {
  const [open, setOpen] = useState(false);
  return (
    <div className="grid grid-cols-1 max-w-2xl w-full gap-6 px-6 py-8">
      <div className="flex flex-col items-center">
        <StorytaleLogo />
      </div>

      <div className="flex flex-col items-center text-center gap-1">
        <h1 className="text-base font-medium leading-tight text-foreground">
          What are you into?
        </h1>
        <p className="text-sm text-muted-foreground">
          Personalise your feed by picking topics you love.
        </p>
      </div>

      <Suspense fallback={<InterestSkeletonWhenFetching />}>
        <InterestSelectionForm />
      </Suspense>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger>
          <div>Invite</div>
        </DialogTrigger>
        <DialogContent showCloseButton={false}>
          <InviteCard />
        </DialogContent>
      </Dialog>
    </div>
  );
}
