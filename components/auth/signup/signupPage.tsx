/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useTransition } from "react";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { SmartContactInput } from "@/components/EmailPhoneInput";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Field, FieldError } from "@/components/ui/field";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { StorytaleLogo } from "../login/storytale-logo";
import { Spinner } from "@/components/ui/spinner";
import { useRegister } from "@/hooks/api";
import { CAPCONS_CIRCLE_ID } from "@/config/constants";

const signupSchema = z
  .object({
    name: z.string().min(2, "Full name must be at least 2 characters"),
    emailOrPhone: z.union([
      z.string().min(1, "Email or phone number is required"),
      z.object({
        value: z.string().min(1, "Email or phone is required"),
        mode: z.enum(["email", "phone"]),
        phone: z.string().optional(),
        dialCode: z.string().optional(),
      }),
    ]),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    marketing: z.boolean(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type SignupValues = z.infer<typeof signupSchema>;

export default function SignUpPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { mutateAsync: registerUserMutation, isPending: isRegisterPending } =
    useRegister();
  const [isPending, startTransition] = useTransition();

  const router = useRouter();
  const form = useForm({
    defaultValues: {
      name: "",
      emailOrPhone: "",
      password: "",
      confirmPassword: "",
      marketing: false,
    } as SignupValues,
    validators: {
      onSubmit: signupSchema,
    },
    onSubmit: ({ value }) => {
      startTransition(async () => {
        try {
          const isPhone =
            typeof value.emailOrPhone !== "string" &&
            value.emailOrPhone.mode === "phone";

          const email =
            typeof value.emailOrPhone === "string"
              ? value.emailOrPhone.includes("@")
                ? value.emailOrPhone
                : undefined
              : value.emailOrPhone.mode === "email"
                ? value.emailOrPhone.value
                : undefined;

          const country_code =
            typeof value.emailOrPhone !== "string" &&
            value.emailOrPhone.dialCode
              ? value.emailOrPhone.dialCode
              : "";

          let phone: string | undefined;
          let method: "email" | "phone" = "email";

          if (isPhone) {
            const rawPhone =
              typeof value.emailOrPhone !== "string"
                ? (value.emailOrPhone as any).phone
                : value.emailOrPhone;

            phone = rawPhone
              ? rawPhone.replace(/^\+/, "").slice(country_code.length)
              : undefined;
            method = "phone";
          } else if (
            typeof value.emailOrPhone === "string" &&
            !value.emailOrPhone.includes("@")
          ) {
            phone = value.emailOrPhone;
            method = "phone";
          }

          const credential = email || phone || "";

          await registerUserMutation(
            {
              circle_id: CAPCONS_CIRCLE_ID,
              credential,
              country_code,
              password: value.password,
              name: value.name,
            },
            {
              onSuccess: (data) => {
                const params = new URLSearchParams({
                  request_id: data.request_id,
                  credential,
                  method,
                  password_reset: "no",
                });
                router.push(`/verify?${params.toString()}`);
              },
            },
          );
        } catch (error: any) {
          console.error(
            "Signup failed:",
            error.response?.data || error.message,
          );
        }
      });
    },
  });

  return (
    <div className="grid grid-cols-1 max-w-sm w-full justify-items-center  gap-6 px-6 py-8">
      <StorytaleLogo />
      <div className="flex flex-col gap-1 items-center">
        <h1 className="text-base font-medium leading-tight text-foreground">
          Join Capcons
        </h1>
        <p className="text-sm text-muted-foreground">
          Where community drives commerce.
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
        <form.Field name="name">
          {(field) => {
            const isInvalid =
              (field.state.meta.isTouched || form.state.isSubmitted) &&
              field.state.meta.errors.length > 0;
            return (
              <Field
                disabled={isPending || isRegisterPending}
                data-invalid={isInvalid}
              >
                <Input
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="Full Name"
                  autoComplete="name"
                  className="bg-white text-xs!"
                  aria-invalid={isInvalid ? "true" : undefined}
                  size="lg"
                  disabled={isPending || isRegisterPending}
                />
                {isInvalid && (
                  <FieldError>
                    {typeof field.state.meta.errors[0]?.message === "string"
                      ? field.state.meta.errors[0]?.message
                      : "Full name is required"}
                  </FieldError>
                )}
              </Field>
            );
          }}
        </form.Field>

        <form.Field name="emailOrPhone">
          {(field) => {
            const isInvalid =
              (field.state.meta.isTouched || form.state.isSubmitted) &&
              field.state.meta.errors.length > 0;
            return (
              <Field
                disabled={isPending || isRegisterPending}
                data-invalid={isInvalid}
              >
                <SmartContactInput
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(val) => field.handleChange(val)}
                  placeholder="Enter Email or Phone Number"
                  autoComplete="email"
                  className="bg-white text-xs!"
                  aria-invalid={isInvalid ? "true" : undefined}
                  size="lg"
                  disabled={isPending || isRegisterPending}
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
        <form.Field name="password">
          {(field) => {
            const isInvalid =
              (field.state.meta.isTouched || form.state.isSubmitted) &&
              field.state.meta.errors.length > 0;
            return (
              <Field
                disabled={isPending || isRegisterPending}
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
                    placeholder="Password"
                    autoComplete="new-password"
                    className="bg-white text-xs"
                    aria-invalid={
                      field.state.meta.isTouched &&
                      field.state.meta.errors.length > 0
                        ? "true"
                        : undefined
                    }
                    size="lg"
                    disabled={isPending || isRegisterPending}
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
                      disabled={isPending || isRegisterPending}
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

        <form.Field name="confirmPassword">
          {(field) => {
            const isInvalid =
              (field.state.meta.isTouched || form.state.isSubmitted) &&
              field.state.meta.errors.length > 0;
            return (
              <Field
                disabled={isPending || isRegisterPending}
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
                    placeholder="Confirm Password"
                    autoComplete="new-password"
                    className="bg-white text-xs"
                    aria-invalid={
                      field.state.meta.isTouched &&
                      field.state.meta.errors.length > 0
                        ? "true"
                        : undefined
                    }
                    size="lg"
                    disabled={isPending || isRegisterPending}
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
                      disabled={isPending || isRegisterPending}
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

        <form.Field name="marketing">
          {(field) => {
            const isInvalid =
              (field.state.meta.isTouched || form.state.isSubmitted) &&
              field.state.meta.errors.length > 0;
            return (
              <Field
                disabled={isPending || isRegisterPending}
                data-invalid={isInvalid}
                className={"flex gap-2 flex-row"}
              >
                <Checkbox
                  id={field.name}
                  checked={field.state.value}
                  onCheckedChange={(checked) =>
                    field.handleChange(checked === true)
                  }
                  aria-invalid={
                    field.state.meta.isTouched &&
                    field.state.meta.errors.length > 0
                      ? "true"
                      : undefined
                  }
                  className="mt-0.5"
                  disabled={isPending || isRegisterPending}
                />
                <Label
                  htmlFor={field.name}
                  className="cursor-pointer font-medium text-xs! leading-snug text-muted-foreground"
                >
                  By submitting this form, you agree to receive recurring
                  automated promotional and personalized marketing text
                  messages.
                </Label>
              </Field>
            );
          }}
        </form.Field>

        <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting]}>
          {([canSubmit, isSubmitting]) => (
            <Button
              type="submit"
              disabled={
                !canSubmit || isSubmitting || isPending || isRegisterPending
              }
              className="text-white"
            >
              {isPending && <Spinner />}{" "}
              {isSubmitting || isPending ? "Signing Up…" : "Sign Up"}
            </Button>
          )}
        </form.Subscribe>
      </form>

      <div className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">
          Already have an account?{" "}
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
