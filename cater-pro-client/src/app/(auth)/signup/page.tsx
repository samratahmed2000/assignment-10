import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthSkeleton } from "@/components/auth/AuthForm";
import { AuthPageShell } from "@/components/auth/AuthPageShell";
import { SignUpForm } from "@/components/auth/SignUpForm";

export const metadata: Metadata = {
  title: "Create your account | CaterPro",
  description:
    "Create a CaterPro customer account to plan events, book catering and follow every step of your service.",
};

export default function SignUpPage() {
  return (
    <AuthPageShell>
      <Suspense
        fallback={
          <div className="animate-pulse motion-reduce:animate-none">
            <AuthSkeleton />
          </div>
        }
      >
        <SignUpForm />
      </Suspense>
    </AuthPageShell>
  );
}
