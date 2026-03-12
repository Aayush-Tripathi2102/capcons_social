
"use client";
import { useTransition } from "react";
import { useForm } from "@tanstack/react-form";

import { Calendar } from "@/components/ui/calendar";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { CalendarIcon } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import { descriptionSchema, TDescriptionForm } from "../_components/schema";
import useOnboardingForm from "../_components/onboardingFormHook";
import { useRouter } from "next/navigation";
import { useOnboardingFormContext } from "../_components/OnboardingFormContext";

export default function DescriptionPage() {
  const [isPending, startTransition] = useTransition();
  const form = useOnboardingFormContext();
  const router = useRouter();

  const handleNext = async () => {
    const { dob, description, username } = form.state.values;
    let hasErrors = false;

    if (!dob) {
      await form.validateField("dob", "change");
      hasErrors = true;
    }
    if (!description || description.length < 10) {
      await form.validateField("description", "change");
      hasErrors = true;
    }
    if (!hasErrors) router.push("/register/interest");
    console.log(dob, description, username)
  };
  //   const form = useForm({
  //     defaultValues: {
  //       dob: "",
  //       description: "",
  //     } as TDescriptionForm,
  //     validators: {
  //       onChange: descriptionSchema,
  //       onSubmit: descriptionSchema,
  //     },
  //     onSubmit: ({ value }) => {
  //       startTransition(async () => {
  //         try {
  //           console.log("Submitting Description:", value);
  //         } catch (error) {
  //           console.error(
  //             "Update failed:",
  //             error instanceof Error ? error.message : "Unknown error occurred",
  //           );
  //         }
  //       });
  //     },
  //   });

  return (
    <section className="flex w-full max-w-md flex-col items-center gap-8 py-16">
      <div className="flex flex-col items-center gap-1.5 text-center">
        <h1 className="text-base font-medium leading-tight tracking-tight text-foreground">
          Tell us about yourself
        </h1>
        <p className="text-sm text-muted-foreground">
          Add your date of birth and a short description.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          handleNext();
        }}
        className="flex flex-col gap-4 max-w-sm w-full mx-auto"
        noValidate
      >
        <form.Field name="dob">
          {(field) => {
            const isInvalid =
              (field.state.meta.isTouched || form.state.isSubmitted) &&
              field.state.meta.errors.length > 0;

            return (
              <Field disabled={isPending} data-invalid={isInvalid}>
                <InputGroup>
                  <Popover>
                    <PopoverTrigger
                      className={"flex! justify-between! w-full!"}
                    >
                      <InputGroupInput
                        aria-label="Date of Birth"
                        placeholder="Date of Birth"
                        type="search"
                        readOnly
                        value={
                          field.state.value
                            ? new Date(field.state.value).toLocaleDateString()
                            : ""
                        }
                        className="w-full! *:[input]:cursor-pointer!"
                      />
                      <InputGroupAddon
                        align="inline-end"
                        className="bg-transparent border-0 pointer-events-none"
                      >
                        <CalendarIcon
                          aria-hidden="true"
                          className="size-5! cursor-pointer!"
                        />
                      </InputGroupAddon>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="end">
                      <Calendar
                        captionLayout="dropdown"
                        endMonth={new Date(2030, 11)}
                        mode="single"
                        onSelect={(date) => {
                          field.handleChange(date ? date.toISOString() : "");
                        }}
                        selected={
                          field.state.value
                            ? new Date(field.state.value)
                            : undefined
                        }
                        startMonth={new Date(1930, 0)}
                      />
                    </PopoverContent>
                  </Popover>
                </InputGroup>
                {isInvalid && (
                  <FieldError>
                    {typeof field.state.meta.errors[0]?.message === "string"
                      ? field.state.meta.errors[0]?.message
                      : "Invalid date"}
                  </FieldError>
                )}
              </Field>
            );
          }}
        </form.Field>

        <form.Field name="description">
          {(field) => {
            const isInvalid =
              (field.state.meta.isTouched || form.state.isSubmitted) &&
              field.state.meta.errors.length > 0;

            return (
              <Field disabled={isPending} data-invalid={isInvalid}>
                <Textarea
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="Description"
                  disabled={isPending}
                  aria-invalid={isInvalid ? "true" : undefined}
                />
                {isInvalid && (
                  <FieldError>
                    {typeof field.state.meta.errors[0]?.message === "string"
                      ? field.state.meta.errors[0]?.message
                      : "Description is required"}
                  </FieldError>
                )}
              </Field>
            );
          }}
        </form.Field>

 
            <Button
              type="submit"
            //   disabled={!canSubmit || isSubmitting || isPending}
              className="rounded-full px-8 text-white self-center mt-2"
            >
              Next
            </Button>
       
      </form>
    </section>
  );
}
