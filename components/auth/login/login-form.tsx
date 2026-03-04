"use client";

import { useState, useTransition } from "react";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import Link from "next/link";
import { EyeIcon, EyeOffIcon, Loader2Icon } from "lucide-react";
import { apiRequest as api } from "@/config/clientConfig";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Field, FieldError } from "@/components/ui/field";
import { StorytaleLogo } from "./storytale-logo";
import { Spinner } from "@/components/ui/spinner";
import { SmartContactInput } from "@/components/EmailPhoneInput";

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
});

type LoginValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [isPending, startTransition] = useTransition();

  const form = useForm({
    defaultValues: {
      emailOrUsername: "",
      password: "",
    } as LoginValues,
    validators: {
      onSubmit: loginSchema,
    },
    onSubmit: ({ value }) => {
      startTransition(async () => {
        try {
          const isPhone =
            typeof value.emailOrUsername !== "string" &&
            value.emailOrUsername.mode === "phone";

          const credential =
            typeof value.emailOrUsername === "string"
              ? value.emailOrUsername
              : value.emailOrUsername.value;

          const country_code =
            typeof value.emailOrUsername !== "string" &&
            value.emailOrUsername.dialCode
              ? value.emailOrUsername.dialCode
              : "";

          const response = await api.post(
            "/auth/login",
            {
              credential,
              password: value.password,
              country_code,
              circle_id: "",
              remember_me: "yes",
            },
            {
              headers: {
                "Content-Type": "multipart/form-data",
              },
            },
          );

          if (response.data.success) {
            window.location.href = "/social";
          }
        } catch (error: any) {
          console.error("Login failed:", error.response?.data || error.message);
        }
      });
    },
  });

  return (
    <div className="grid grid-cols-1 max-w-sm w-full  gap-6 px-6 py-8">
      <StorytaleLogo />

      <div className="flex flex-col gap-1">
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
        className="flex flex-col gap-3"
        noValidate
      >
        <form.Field name="emailOrUsername">
          {(field) => (
            <Field>
              <SmartContactInput
                id={field.name}
                name={field.name}
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(value) => field.handleChange(value)}
                placeholder="Email or username"
                autoComplete="username"
                className="bg-white"
                aria-invalid={
                  field.state.meta.isTouched &&
                  field.state.meta.errors.length > 0
                }
                size="lg"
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
          )}
        </form.Field>

        <form.Field name="password">
          {(field) => {
            const hasError =
              field.state.meta.isTouched && field.state.meta.errors.length > 0;
            return (
              <Field>
                <InputGroup>
                  <InputGroupInput
                    id={field.name}
                    name={field.name}
                    type={showPassword ? "text" : "password"}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className={"bg-white"}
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

        <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting]}>
          {([canSubmit, isSubmitting]) => (
            <Button
              className=" text-white"
              type="submit"
              disabled={!canSubmit || isSubmitting || isPending}
            >
              {isPending && <Spinner />}{" "}
              {isSubmitting || isPending ? "Logging in…" : "Log in"}
            </Button>
          )}
        </form.Subscribe>
      </form>

      <div className="flex flex-col gap-1">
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
