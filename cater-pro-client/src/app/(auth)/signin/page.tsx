import type { Metadata } from "next";

import { AuthPageShell } from "@/components/auth/AuthPageShell";
import { SignInForm } from "@/components/auth/SignInForm";

export const metadata: Metadata = {
  title: "Sign in | CaterPro",
  description:
    "Sign in to your CaterPro account to follow your bookings, payments and event progress in one place.",
};

export default function SignInPage() {
  return (
    <AuthPageShell>
      <SignInForm />
    </AuthPageShell>
  );
}
