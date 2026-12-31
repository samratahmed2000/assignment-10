import { Suspense } from "react";
import type { Metadata } from "next";

import { AuthSkeleton } from "@/components/auth/AuthForm";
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
      <Suspense
        fallback={
          <div className="animate-pulse motion-reduce:animate-none">
            <AuthSkeleton />
          </div>
        }
      >
        <SignInForm />
      </Suspense>
    </AuthPageShell>
  );
}
