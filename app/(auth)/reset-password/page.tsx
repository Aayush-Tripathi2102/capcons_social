"use client";

import { useState, useTransition } from "react";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import Link from "next/link";
import { EyeIcon, EyeOffIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Field, FieldError } from "@/components/ui/field";
import { useResetPassword } from "@/hooks/api/auth/queries";

const resetSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ResetValues = z.infer<typeof resetSchema>;

export default function ResetPasswordPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { mutateAsync: resetPassword, isPending: isResetPending } =
    useResetPassword();
  const [isPending, startTransition] = useTransition();

  const form = useForm({
    defaultValues: {
      password: "",
      confirmPassword: "",
    } as ResetValues,
    validators: {
      onSubmit: resetSchema,
    },
    onSubmit: async ({ value }) => {
      startTransition(async () => {
        await resetPassword({
          new_password: value.password,
        });
      });
    },
  });

  return (
    <div className="flex w-full max-w-md flex-col gap-6 px-6 py-8">
      <div className="flex flex-col gap-1 items-center">
        <h1 className="text-base font-medium leading-tight text-foreground">
          Reset Password
        </h1>
        <p className="text-sm text-muted-foreground text-center">
          Choose a strong new password for your account.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
        className="flex flex-col gap-3 w-full"
        noValidate
      >
        {/* New Password */}
        <form.Field name="password">
          {(field) => {
            const isInvalid =
              (field.state.meta.isTouched || form.state.isSubmitted) &&
              field.state.meta.errors.length > 0;
            return (
              <Field
                disabled={isPending || isResetPending}
                data-invalid={isInvalid}
              >
                <InputGroup>
                  <InputGroupInput
                    id={field.name}
                    name={field.name}
                    type={showPassword ? "text" : "password"}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="New Password"
                    autoComplete="new-password"
                    className="bg-white"
                    aria-invalid={
                      field.state.meta.isTouched &&
                      field.state.meta.errors.length > 0
                        ? "true"
                        : undefined
                    }
                    size="lg"
                  />
                  <InputGroupAddon align="inline-end">
                    <Button
                      type="button"
                      size="icon-xs"
                      variant="ghost"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      onClick={() => setShowPassword((v) => !v)}
                    >
                      {showPassword ? (
                        <EyeOffIcon size={15} aria-hidden="true" />
                      ) : (
                        <EyeIcon size={15} aria-hidden="true" />
                      )}
                    </Button>
                  </InputGroupAddon>
                </InputGroup>
                {field.state.meta.isTouched &&
                  field.state.meta.errors.length > 0 && (
                    <FieldError>
                      {field.state.meta.errors[0]?.message}
                    </FieldError>
                  )}
              </Field>
            );
          }}
        </form.Field>

        {/* Confirm Password */}
        <form.Field name="confirmPassword">
          {(field) => {
            const isInvalid =
              (field.state.meta.isTouched || form.state.isSubmitted) &&
              field.state.meta.errors.length > 0;
            return (
              <Field
                disabled={isPending || isResetPending}
                data-invalid={isInvalid}
              >
                <InputGroup>
                  <InputGroupInput
                    id={field.name}
                    name={field.name}
                    type={showConfirmPassword ? "text" : "password"}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="Confirm New Password"
                    autoComplete="new-password"
                    className="bg-white"
                    aria-invalid={
                      field.state.meta.isTouched &&
                      field.state.meta.errors.length > 0
                        ? "true"
                        : undefined
                    }
                    size="lg"
                    disabled={isPending || isResetPending}
                  />
                  <InputGroupAddon align="inline-end">
                    <Button
                      type="button"
                      size="icon-xs"
                      variant="ghost"
                      aria-label={
                        showConfirmPassword ? "Hide password" : "Show password"
                      }
                      onClick={() => setShowConfirmPassword((v) => !v)}
                      disabled={isPending || isResetPending}
                    >
                      {showConfirmPassword ? (
                        <EyeOffIcon size={15} aria-hidden="true" />
                      ) : (
                        <EyeIcon size={15} aria-hidden="true" />
                      )}
                    </Button>
                  </InputGroupAddon>
                </InputGroup>
                {field.state.meta.isTouched &&
                  field.state.meta.errors.length > 0 && (
                    <FieldError>
                      {field.state.meta.errors[0]?.message}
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
              disabled={
                !canSubmit || isSubmitting || isPending || isResetPending
              }
              className="text-white"
            >
              {isSubmitting || isPending || isResetPending
                ? "Resetting…"
                : "Reset Password"}
            </Button>
          )}
        </form.Subscribe>
      </form>

      <div className="flex flex-col gap-1 w-full items-center">
        <p className="text-sm text-muted-foreground">
          Remembered your password?{" "}
          <Link
            href="/login"
            className="font-medium text-foreground hover:underline"
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
