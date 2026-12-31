import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { z } from "zod";

import { phonePattern } from "@/lib/validators/auth";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const mongoUri = requireEnv("MONGODB_URI");
const baseURL = requireEnv("BETTER_AUTH_URL");
const client = new MongoClient(mongoUri);
// The connection string carries the shared database name (docs/ENVIRONMENT_VARIABLES.md).
const db = client.db();

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
const googleProvider =
  googleClientId && googleClientSecret
    ? {
        google: {
          clientId: googleClientId,
          clientSecret: googleClientSecret,
        },
      }
    : undefined;

const serverPhoneSchema = z
  .string()
  .trim()
  .max(30, "Phone number must be 30 characters or fewer.")
  .regex(phonePattern, "Enter a valid phone number.");

const serverAddressSchema = z
  .string()
  .trim()
  .max(200, "Address must be 200 characters or fewer.");

function assertPasswordPolicy(password: string) {
  const valid =
    password.length >= 8 &&
    password.length <= 128 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /\d/.test(password);

  if (!valid) {
    throw new APIError("BAD_REQUEST", {
      code: "PASSWORD_TOO_WEAK",
      message:
        "Password must be 8–128 characters and include an uppercase letter, a lowercase letter and a number.",
    });
  }
}

export const auth = betterAuth({
  baseURL,
  secret: requireEnv("BETTER_AUTH_SECRET"),
  trustedOrigins: [baseURL],
  database: mongodbAdapter(db, {
    client,
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  ...(googleProvider ? { socialProviders: googleProvider } : {}),
  plugins: [jwt()],
  user: {
    additionalFields: {
      // Never accepted from the visitor: forced to the default on every create.
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: false,
      },
      isActive: {
        type: "boolean",
        required: false,
        defaultValue: true,
        input: false,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
        validator: { input: serverPhoneSchema },
      },
      address: {
        type: "string",
        required: false,
        input: true,
        validator: { input: serverAddressSchema },
      },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") {
        return;
      }

      const body = ctx.body as Record<string, unknown> | undefined;
      if (!body) {
        return;
      }

      const name = typeof body.name === "string" ? body.name.trim() : "";
      const email =
        typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
      const password = typeof body.password === "string" ? body.password : "";

      if (name.length < 2 || name.length > 80) {
        throw new APIError("BAD_REQUEST", {
          code: "INVALID_NAME",
          message: "Name must be between 2 and 80 characters.",
        });
      }

      assertPasswordPolicy(password);

      return {
        context: {
          body: {
            ...body,
            name,
            email,
          },
        },
      };
    }),
  },
});
