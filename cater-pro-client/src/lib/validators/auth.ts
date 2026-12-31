import { z } from "zod";

export const phonePattern = /^[+()\d\s-]{5,30}$/;

export const signUpSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Enter your full name (at least 2 characters).")
      .max(80, "Name must be 80 characters or fewer."),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .pipe(z.email("Enter a valid email address.")),
    password: z
      .string()
      .min(8, "Use at least 8 characters.")
      .max(128, "Use 128 characters or fewer.")
      .regex(/[a-z]/, "Include at least one lowercase letter.")
      .regex(/[A-Z]/, "Include at least one uppercase letter.")
      .regex(/\d/, "Include at least one number."),
    confirmPassword: z.string().min(1, "Confirm your password."),
    phone: z
      .string()
      .trim()
      .max(30, "Phone number must be 30 characters or fewer.")
      .refine(
        (value) => value === "" || phonePattern.test(value),
        "Enter a valid phone number or leave this field blank."
      )
      .optional(),
    address: z
      .string()
      .trim()
      .max(200, "Address must be 200 characters or fewer.")
      .optional(),
  })
  .strict()
  .refine((values) => values.confirmPassword === values.password, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type SignUpValues = z.infer<typeof signUpSchema>;

export const signInSchema = z
  .object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .pipe(z.email("Enter a valid email address.")),
    password: z
      .string()
      .min(1, "Enter your password.")
      .max(128, "Use 128 characters or fewer."),
  })
  .strict();

export type SignInValues = z.infer<typeof signInSchema>;
