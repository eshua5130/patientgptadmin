// validations/loginSchema.js
// Zod schema = the rules for what a valid login form looks like.
// React Hook Form uses this to validate BEFORE we ever call the API.

import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Enter a valid email address"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters"),
});
