import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";
import { AuthPoster } from "@/components/auth/AuthPoster";
import { ProgrammeRule } from "@/components/shared/ProgrammeRule";
import { Wordmark } from "@/components/shared/Wordmark";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { AuthPageShellProps } from "@/types/auth";

export function AuthPageShell({ children }: AuthPageShellProps) {
  return (
    <main className="min-h-svh bg-background px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
      <div className="mx-auto grid w-full max-w-300 gap-5 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_440px] lg:items-start lg:gap-10 xl:gap-12">
        <AuthPoster />

        <section
          id="auth-form"
          className="mx-auto w-full max-w-110 scroll-mt-6 lg:mx-0"
        >
          <Link
            href="/"
            className="group mb-3 inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-semibold text-peacock underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
          >
            <ArrowLeftIcon
              aria-hidden="true"
              className="size-4 transition-transform group-hover:-translate-x-0.5 motion-reduce:transform-none"
            />
            Back to home
          </Link>
          <Card className="w-full gap-6 border-border shadow-card [--card-spacing:--spacing(6)] sm:[--card-spacing:--spacing(8)]">
            <CardHeader className="gap-0">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <ProgrammeRule />
                <Link
                  href="/"
                  aria-label="CaterPro home"
                  className="rounded-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none"
                >
                  <Wordmark className="text-lg" />
                </Link>
              </div>
            </CardHeader>
            <CardContent>{children}</CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}
