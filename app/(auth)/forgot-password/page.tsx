"use client";

import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldError } from "@/components/ui/field";

const forgotSchema = z.object({
  emailOrPhone: z.string().min(1, "Email or phone number is required"),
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
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <Input
                  id={field.name}
                  name={field.name}
                  type="text"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="Email or Phone Number"
                  autoComplete="email"
                  className="bg-white"
                  aria-invalid={isInvalid}
                  size="lg"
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
