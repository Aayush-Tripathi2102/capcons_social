/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useTransition } from "react";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Field, FieldError } from "@/components/ui/field";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { StorytaleLogo } from "./storytale-logo";
import { Spinner } from "@/components/ui/spinner";
import { SmartContactInput } from "@/components/EmailPhoneInput";
import { useLogin } from "@/hooks/api";
import { localStorageService } from "@/lib/localStorage";

const loginSchema = z.object({
  emailOrUsername: z.union([
    z.string().min(1, "Email or username is required"),
    z.object({
      value: z.string().min(1, "Email or phone is required"),
      mode: z.enum(["email", "phone"]),
      phone: z.string().optional(),
      dialCode: z.string().optional(),
    }),
  ]),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean(),
});

type LoginValues = z.infer<typeof loginSchema>;



export function LoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isPending, startTransition] = useTransition();
  const { mutateAsync: loginUserAsync, isPending: isLoginPending } = useLogin();

  const form = useForm({
    defaultValues: {
      emailOrUsername: "",
      password: "",
      rememberMe: true,
    } as LoginValues,
    validators: {
      onChange: loginSchema,
      onSubmit: loginSchema,
    },
    onSubmit: ({ value }) => {
      startTransition(async () => {
        try {
          const credential =
            typeof value.emailOrUsername === "string"
              ? value.emailOrUsername
              : value.emailOrUsername.value;

          const method: "email" | "phone" =
            typeof value.emailOrUsername !== "string" &&
            value.emailOrUsername.mode === "phone"
              ? "phone"
              : credential.includes("@")
                ? "email"
                : "phone";

          const country_code =
            typeof value.emailOrUsername !== "string" &&
            value.emailOrUsername.dialCode
              ? value.emailOrUsername.dialCode
              : "";

          await loginUserAsync(
            {
              credential,
              password: value.password,
              country_code,
              remember_me: value.rememberMe ? "yes" : "no",
            },
            {
              onSuccess: async (data) => {
                localStorageService.setActiveUserId(data.user_id ?? "");
                localStorageService.setActiveWorkspaceId(
                  "674e9cf6477a49f180248d72",
                );
                localStorageService.setActiveCircleSlug(
                    "capcons",
                );
                localStorageService.setActiveUserIsVerified(
                  data.is_verified ? "true" : "false",
                );

                if (data.is_verified === false) {
                  const params = new URLSearchParams({
                    request_id: data.request_id,
                    credential,
                    method,
                    password_reset: "no",
                  });
                  router.push(`/verify?${params.toString()}`);
                } else {
                  router.push("/social");
                }
              },
            },
          );
        } catch (error: any) {
          console.error("Login failed:", error.response?.data || error.message);
        }
      });
    },
  });

  return (
    <div className="grid grid-cols-1 max-w-sm w-full justify-items-center  gap-6 px-6 py-8">
      <StorytaleLogo />

      <div className="flex flex-col items-center gap-1">
        <h1 className="text-base font-medium leading-tight text-foreground">
          Login to Capcons
        </h1>
        <p className="text-sm text-muted-foreground">
          Connect your audience. Sell without friction.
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
        <form.Field name="emailOrUsername">
          {(field) => {
            const isInvalid =
              (field.state.meta.isTouched || form.state.isSubmitted) &&
              field.state.meta.errors.length > 0;
            return (
              <Field disabled={isPending || isLoginPending}>
                <SmartContactInput
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(value) => field.handleChange(value)}
                  placeholder="Email or username"
                  autoComplete="username"
                  className="bg-white"
                  aria-invalid={isInvalid ? "true" : undefined}
                  size="lg"
                  disabled={isPending || isLoginPending}
                />
                {field.state.meta.isTouched &&
                  field.state.meta.errors.length > 0 && (
                    <FieldError>
                      {typeof field.state.meta.errors[0]?.message === "string"
                        ? field.state.meta.errors[0]?.message
                        : "Login credential is required"}
                    </FieldError>
                  )}
              </Field>
            );
          }}
        </form.Field>

        <form.Field name="password">
          {(field) => {
            const hasError =
              field.state.meta.isTouched && field.state.meta.errors.length > 0;
            return (
              <Field disabled={isPending || isLoginPending}>
                <InputGroup>
                  <InputGroupInput
                    id={field.name}
                    name={field.name}
                    type={showPassword ? "text" : "password"}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className={"bg-white text-xs"}
                    placeholder="Password"
                    autoComplete="current-password"
                    aria-invalid={hasError ? true : undefined}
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

        <form.Field name="rememberMe">
          {(field) => (
            <Field
              disabled={isPending || isLoginPending}
              className="flex flex-row items-center gap-2"
            >
              <Checkbox
                id={field.name}
                checked={field.state.value}
                onCheckedChange={(checked) =>
                  field.handleChange(checked === true)
                }
              />
              <Label
                htmlFor={field.name}
                className="cursor-pointer text-xs font-medium leading-snug text-muted-foreground"
              >
                Remember me
              </Label>
            </Field>
          )}
        </form.Field>

        <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting]}>
          {([canSubmit, isSubmitting]) => (
            <Button
              className=" text-white"
              type="submit"
              disabled={
                !canSubmit || isSubmitting || isPending || isLoginPending
              }
            >
              {isPending || (isLoginPending && <Spinner />)}{" "}
              {isSubmitting || isPending || isLoginPending
                ? "Logging in…"
                : "Log in"}
            </Button>
          )}
        </form.Subscribe>
      </form>

      <div className="flex flex-col gap-1 w-full items-center">
        <Link
          href="/forgot-password"
          className="text-sm text-foreground hover:underline"
        >
          Forgot password?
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
