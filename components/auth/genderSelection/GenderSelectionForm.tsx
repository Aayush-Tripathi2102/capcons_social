"use client";

import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { CheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardPanel } from "@/components/ui/card";
import { Radio, RadioGroup } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";

const schema = z.object({
  gender: z.enum(["male", "female", "prefer_not_to_say"], {
    required_error: "Please select a gender",
  }),
});

const options = [
  {
    value: "male",
    label: "Male",
    description: "Because I need money to live my life?",
    avatar: (
      <svg
        width="48"
        height="48"
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="24" cy="24" r="24" fill="#e8d5c4" />
        <ellipse cx="24" cy="14" rx="11" ry="8" fill="#6b3f2a" />
        <rect x="13" y="14" width="22" height="6" fill="#6b3f2a" />
        <ellipse cx="24" cy="26" rx="9" ry="10" fill="#f0c89a" />
        <circle cx="20.5" cy="24" r="1.2" fill="#3d2b1f" />
        <circle cx="27.5" cy="24" r="1.2" fill="#3d2b1f" />
        <ellipse cx="24" cy="31" rx="6" ry="3" fill="#8b5e3c" opacity="0.4" />
        <path
          d="M21 29.5 Q24 31.5 27 29.5"
          stroke="#8b5e3c"
          strokeWidth="1"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    value: "female",
    label: "Female",
    description: "Sometimes we need to be productive.",
    avatar: (
      <svg
        width="48"
        height="48"
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="24" cy="24" r="24" fill="#f5e6d8" />
        <ellipse cx="24" cy="22" rx="12" ry="13" fill="#7b3f1e" />
        <ellipse cx="24" cy="26" rx="9" ry="10" fill="#f5c5a3" />
        <path
          d="M12 20 Q14 10 24 9 Q34 10 36 20 Q32 15 24 15 Q16 15 12 20Z"
          fill="#7b3f1e"
        />
        <path d="M13 22 Q11 30 13 36 Q12 26 14 22Z" fill="#7b3f1e" />
        <path d="M35 22 Q37 30 35 36 Q36 26 34 22Z" fill="#7b3f1e" />
        <circle cx="20.5" cy="25" r="1.2" fill="#3d2b1f" />
        <circle cx="27.5" cy="25" r="1.2" fill="#3d2b1f" />
        <path
          d="M21.5 30 Q24 32 26.5 30"
          stroke="#c47a6a"
          strokeWidth="1.2"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="19" cy="28" r="2.5" fill="#f08080" opacity="0.3" />
        <circle cx="29" cy="28" r="2.5" fill="#f08080" opacity="0.3" />
      </svg>
    ),
  },
  {
    value: "prefer_not_to_say",
    label: "Prefer not to say",
    description: "Because I need money to live my life?",
    avatar: (
      <svg
        width="48"
        height="48"
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="24" cy="24" r="24" fill="#e0e0e0" />
        <rect x="13" y="15" width="22" height="3" rx="1.5" fill="#555" />
        <ellipse cx="24" cy="15" rx="8" ry="4" fill="#555" />
        <ellipse cx="24" cy="28" rx="9" ry="9" fill="#d4b896" />
        <circle cx="20.5" cy="27" r="1.2" fill="#3d2b1f" />
        <circle cx="27.5" cy="27" r="1.2" fill="#3d2b1f" />
        <path
          d="M21 31.5 L27 31.5"
          stroke="#8b7355"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
] as const;

export default function GenderSelect() {
  const form = useForm({
    defaultValues: { gender: "" as z.infer<typeof schema>["gender"] | "" },
    validators: { onSubmit: schema },
    onSubmit: async ({ value }) => {
      // console.log("Selected gender:", value);
    },
  });

  return (
    <div className="flex min-h-svh flex-col items-start justify-center  px-16 py-12">
      <div className="mb-8 flex flex-col gap-1 items-center text-center w-full">
        <h1 className="text-base font-medium leading-tight text-foreground">
          Select your Gender
        </h1>
        <p className="text-sm text-muted-foreground">
          Not a Member? Start a{" "}
          <span className="text-sm text-muted-foreground">
            14 day free trial.
          </span>
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
        className="flex w-full flex-col gap-10"
        noValidate
      >
        <form.Field name="gender">
          {(field) => (
            <RadioGroup
              value={field.state.value}
              onValueChange={(val) =>
                field.handleChange(val as z.infer<typeof schema>["gender"])
              }
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3"
              aria-label="Gender"
            >
              {options.map((opt) => {
                const isSelected = field.state.value === opt.value;
                return (
                  <label key={opt.value} className="relative cursor-pointer ">
                    <Radio value={opt.value} className="sr-only hidden" />
                    <Card
                      className={cn(
                        "sm:w-52 cursor-pointer transition-all duration-150 select-none",
                        "hover:border-primary/40",
                        isSelected
                          ? "border-primary ring-2 ring-primary/20"
                          : "border-border",
                      )}
                    >
                      <CardPanel className="flex flex-col items-center gap-3 p-4">
                        <div className="h-12 w-12 overflow-hidden rounded-full">
                          {opt.avatar}
                        </div>
                        <div className="flex flex-col items-center text-center gap-1">
                          <span className="text-sm font-semibold text-foreground">
                            {opt.label}
                          </span>
                          <span className="text-xs text-muted-foreground leading-relaxed">
                            {opt.description}
                          </span>
                        </div>
                      </CardPanel>
                    </Card>

                    {isSelected && (
                      <span className="absolute right-4.5 top-4.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary">
                        <CheckIcon
                          size={11}
                          strokeWidth={3}
                          className="text-white"
                        />
                      </span>
                    )}
                  </label>
                );
              })}
            </RadioGroup>
          )}
        </form.Field>

        <form.Subscribe selector={(s) => s.errors}>
          {(errors) =>
            errors.length > 0 ? (
              <p className="text-xs text-destructive">{String(errors[0])}</p>
            ) : null
          }
        </form.Subscribe>
        <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting]}>
          {([canSubmit, isSubmitting]) => (
            <Button
              type="submit"
              disabled={!canSubmit || isSubmitting}
              className="w-fit rounded-full px-8 text-sm font-semibold text-white mx-auto"
            >
              {isSubmitting ? "Saving…" : "Next"}
            </Button>
          )}
        </form.Subscribe>
      </form>
    </div>
  );
}
