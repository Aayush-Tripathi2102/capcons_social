"use client";

import { useRef, useTransition } from "react";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import Link from "next/link";
import { OTPInput, type SlotProps } from "input-otp";

import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { useResendOtp, useVerify } from "@/hooks/api";

function Slot({ char, hasFakeCaret, isActive }: SlotProps) {
  return (
    <div
      className={cn(
        "relative flex h-12 w-12 items-center justify-center rounded-lg border border-input bg-white dark:bg-input text-base font-medium text-foreground shadow-xs/5 transition-all",
        isActive && "border-ring ring-[3px] ring-ring/24",
      )}
    >
      {char !== null ? (
        <span>{char}</span>
      ) : (
        <span className="text-muted-foreground/40">—</span>
      )}
      {hasFakeCaret && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="animate-caret-blink h-4 w-px bg-foreground duration-1000" />
        </div>
      )}
    </div>
  );
}

const otpSchema = z.object({
  otp: z.string().length(6, "Please enter the 6-digit code"),
});

type OtpValues = z.infer<typeof otpSchema>;

export default function VerifyOtpPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const { mutateAsync: verifyUserAsync, isPending } = useVerify();
  const { mutateAsync: resendOtpAsync, isPending: isResendPending } =
    useResendOtp();
  const [isVerifyPending, startTransition] = useTransition();

  const form = useForm({
    defaultValues: {
      otp: "",
    } as OtpValues,
    validators: {
      onSubmit: otpSchema,
    },
    onSubmit: async ({ value }) => {
      startTransition(async () => {
        await verifyUserAsync({
          code: value.otp,
        });
      });
    },
  });

  return (
    <div className="flex w-full max-w-md flex-col gap-6 px-6 py-8">
      <div className="flex flex-col gap-1 items-center">
        <h1 className="text-base font-medium leading-tight text-foreground">
          Enter Verification Code
        </h1>
        <p className="text-sm text-center text-muted-foreground">
          We&apos;ve sent a 6-digit code to your email or phone. Enter it below
          to continue.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
        className="flex flex-col gap-4"
        noValidate
      >
        <form.Field name="otp">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field
                disabled={isVerifyPending || isResendPending || isPending}
                data-invalid={isInvalid}
              >
                <OTPInput
                  ref={inputRef}
                  id={field.name}
                  containerClassName="flex items-center gap-3 w-full has-disabled:opacity-50"
                  maxLength={6}
                  value={field.state.value}
                  onChange={(val) => field.handleChange(val)}
                  onBlur={field.handleBlur}
                  onComplete={() => form.handleSubmit()}
                  render={({ slots }) => (
                    <div className="grid w-full grid-cols-6 gap-3">
                      {slots.map((slot, idx) => (
                        <Slot key={idx} {...slot} />
                      ))}
                    </div>
                  )}
                  disabled={isVerifyPending || isResendPending || isPending}
                />
                {isInvalid && (
                  <FieldError>{field.state.meta.errors[0]?.message}</FieldError>
                )}
              </Field>
            );
          }}
        </form.Field>

        <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting]}>
          {([canSubmit, isSubmitting]) => (
            <Button
              type="submit"
              disabled={
                !canSubmit || isSubmitting || isPending || isResendPending
              }
              className="text-white text-sm!"
              size="lg"
            >
              {isSubmitting || isPending || isResendPending
                ? "Verifying…"
                : "Verify Code"}
            </Button>
          )}
        </form.Subscribe>
      </form>

      <div className="flex justify-between items-center gap-1">
        <p className="text-sm text-muted-foreground">
          Didn&apos;t receive a code?{" "}
          <button
            type="button"
            className="font-medium text-foreground hover:underline cursor-pointer"
            onClick={() => resendOtpAsync()}
          >
            Resend
          </button>
        </p>
        <Link
          href="/forgot-password"
          className="text-sm text-foreground hover:underline cursor-pointer"
        >
          Back
        </Link>
      </div>
    </div>
  );
}
