import { z } from "zod";

const MIN_INTERESTS = 5;
const MAX_INTERESTS = 10;

// Step 1: /register/username
export const usernameSchema = z.object({
  username: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .nonempty("Name is required"),
  pfp: z.string().optional(),
});

// Step 2: /register/description
export const descriptionSchema = z.object({
  dob: z.string().optional(),
  description: z
    .string()
    .max(160, "Description must be 160 characters or less")
    .optional(),
});

// Step 3: /register/interest
export const interestSchema = z.object({
  interests: z
    .array(z.string())
    .min(MIN_INTERESTS, `Pick at least ${MIN_INTERESTS} interests`)
    .max(MAX_INTERESTS, `You can select up to ${MAX_INTERESTS} interests`),
});

// Step 4: /register/card (color card selection)
// export const cardSchema = z.object({
//   color_card_id: z.string().nonempty("Please select a color card"),
// });

// Step 5 is just routing to /posts, typically no form validation is needed there.

// Unified schema for the entire multi-step form (useful for final submission or global state)
export const multiStepRegisterSchema = z.object({
  ...usernameSchema.shape,
  ...descriptionSchema.shape,
  ...interestSchema.shape,
  // ...cardSchema.shape,
});

export type TUsernameForm = z.infer<typeof usernameSchema>;
export type TDescriptionForm = z.infer<typeof descriptionSchema>;
export type TInterestForm = z.infer<typeof interestSchema>;
// export type TCardForm = z.infer<typeof cardSchema>;

export type TMultiStepRegisterForm = z.infer<typeof multiStepRegisterSchema>;
