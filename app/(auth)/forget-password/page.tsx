"use client";

import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { SmartContactInput } from "@/components/EmailPhoneInput";
import { Field, FieldError } from "@/components/ui/field";

const forgotSchema = z.object({
  emailOrPhone: z.union([
    z.string().min(1, "Email or phone number is required"),
    z.object({
      value: z.string().min(1, "Email or phone is required"),
      mode: z.enum(["email", "phone"]),
      phone: z.string().optional(),
      dialCode: z.string().optional(),
    }),
  ]),
});

type ForgotValues = z.infer<typeof forgotSchema>;

export default function ForgotPasswordPage() {
  const form = useForm({
    defaultValues: {
      emailOrPhone: "",
    } as ForgotValues,
    validators: {
      onSubmit: forgotSchema,
    },
    onSubmit: async ({ value }) => {
      // TODO: trigger OTP send API
      console.log("Forgot password:", value);
    },
  });

  return (
    <div className="flex w-full max-w-md flex-col gap-6 px-6 py-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-base font-medium leading-tight text-foreground">
          Forgot Password?
        </h1>
        <p className="text-sm text-muted-foreground">
          Enter your email or phone number and we&apos;ll send you a reset code.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
        className="flex flex-col gap-3"
        noValidate
      >
        <form.Field name="emailOrPhone">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && field.state.meta.errors.length > 0;
            return (
              <Field data-invalid={isInvalid}>
                <SmartContactInput
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(val) => field.handleChange(val)}
                  placeholder="Email or Phone Number"
                  autoComplete="email"
                  className="bg-white"
                  aria-invalid={isInvalid ? "true" : undefined}
                  size="lg"
                />
                {isInvalid && (
                  <FieldError>
                    {typeof field.state.meta.errors[0]?.message === "string"
                      ? field.state.meta.errors[0]?.message
                      : "Email or phone is required"}
                  </FieldError>
                )}
              </Field>
            );
          }}
        </form.Field>

        <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting]}>
          {([canSubmit, isSubmitting]) => (
            <Button
              type="submit"
              disabled={!canSubmit || isSubmitting}
              className="text-white"
            >
              {isSubmitting ? "Sending…" : "Send Reset Code"}
            </Button>
          )}
        </form.Subscribe>
      </form>

      <div className="flex flex-col gap-1">
        <Link href="/login" className="text-sm text-foreground hover:underline">
          Back to login
        </Link>
        <p className="text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-medium text-foreground hover:underline"
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
