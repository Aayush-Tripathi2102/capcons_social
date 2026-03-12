"use client";

import { useForm } from "@tanstack/react-form";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOnboardingFormContext } from "@/app/(auth)/register/_components/OnboardingFormContext";

export default function WhatShouldWeCallYouPage() {
  const form = useOnboardingFormContext();

  const router = useRouter();

  const handleNext = async () => {
    // Validate only the username field before advancing
    const state = form.state.values;
    console.log(state);
    if (!state.username || state.username.length < 3) {
      // Touch the field so errors appear
      await form.validateField("username", "change");
      return;
    }
    router.push("/register/description");
  };
  // const form = useForm({
  //   defaultValues: {
  //     fullName: "",
  //   },
  //   validators: {
  //     onMount: ({ value }) =>
  //       !value.fullName.trim() ? { fullName: "Name is required" } : undefined,
  //   },
  //   onSubmit: async ({ value }) => {
  //     console.log("Submitted:", value);
  //   },
  // });

  return (
    <main className="grid grid-cols-1 max-w-sm w-full  gap-6 px-6 py-8">
      <section className="flex w-full max-w-md flex-col items-center gap-8 py-16">
        <div className="flex flex-col items-center gap-1.5 text-center">
          <h1 className="text-base font-medium leading-tight tracking-tight text-foreground">
            What should we call you?
          </h1>
          <p className="text-sm text-muted-foreground">
            Not a Member?{" "}
            <Link href="#" className="text-sm  text-primary">
              Start a 14 day free trial.
            </Link>
          </p>
        </div>

        <Avatar className="size-20 ring-4 ring-muted sm:size-24">
          <AvatarImage
            src="https://api.dicebear.com/9.x/notionists/svg?seed=felix&backgroundColor=b6e3f4,c0aede,d1d4f9&scale=110"
            alt="Your avatar"
          />
          <AvatarFallback>You</AvatarFallback>
        </Avatar>

        <form
          className="flex w-full flex-col items-center gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleNext();
          }}
        >
          <form.Field
            name="username"
            validators={{
              onChange: ({ value }) =>
                !value.trim()
                  ? "Name is required"
                  : value.trim().length < 2
                    ? "Name must be at least 2 characters"
                    : undefined,
            }}
          >
            {(field) => (
              <Field className="w-full">
                <Input
                  id={field.name}
                  name={field.name}
                  placeholder="Enter your full name"
                  type="text"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  size={"lg"}
                  className={"rounded-xl"}
                  aria-invalid={
                    field.state.meta.isTouched &&
                    field.state.meta.errors.length > 0
                  }
                />
                {field.state.meta.isTouched &&
                  field.state.meta.errors.length > 0 && (
                    <FieldError>
                      {String(field.state.meta.errors[0])}
                    </FieldError>
                  )}
              </Field>
            )}
          </form.Field>

 
              <Button
                type="submit"
                // disabled={!canSubmit || isSubmitting}
                className="rounded-full px-8 text-white"
              >
                Next
              </Button>
      
        </form>
      </section>
    </main>
  );
}
