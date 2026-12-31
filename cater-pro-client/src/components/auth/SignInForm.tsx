"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheckIcon } from "lucide-react";
import {
  AuthForm,
  AuthSkeleton,
  AuthSubmitButton,
  AuthTextField,
  GoogleAuthButton,
  PasswordField,
  type AuthFormAlertState,
} from "@/components/auth/AuthForm";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { FieldGroup, FieldSeparator } from "@/components/ui/field";
import { useToastManager } from "@/components/ui/toast";
import { signIn, useSession } from "@/lib/auth-client";
import { authPageHref, resolvePostSignInPath } from "@/lib/auth-redirect";
import { signInSchema, type SignInValues } from "@/lib/validators/auth";
import { AuthErrorShape } from "@/types/auth";

function mapSignInError(error: AuthErrorShape): AuthFormAlertState {
  const code = error.code ?? "";

  if (code === "INVALID_ORIGIN") {
    return {
      title: "Sign-in unavailable here",
      message:
        "This address isn't allowed to sign in. Open CaterPro from its official site and try again.",
      showRetry: false,
    };
  }

  if (error.status === 429) {
    return {
      title: "Too many attempts",
      message: "Please wait a moment and try again.",
      showRetry: true,
    };
  }

  if (!error.status || error.status >= 500) {
    return {
      title: "We couldn't sign you in",
      message:
        "The service is unavailable right now. Check your connection and try again.",
      showRetry: true,
    };
  }

  // Never reveal whether the email exists or which credential was wrong.
  return {
    title: "Invalid email or password",
    message:
      "The email or password you entered is incorrect. Check your details and try again.",
    showRetry: false,
  };
}

export function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toastManager = useToastManager();
  const { data: session, isPending: sessionPending } = useSession();
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [formAlert, setFormAlert] = useState<AuthFormAlertState | null>(null);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const registered = searchParams.get("registered") === "1";
  const nextParam = searchParams.get("next");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
    mode: "onTouched",
  });

  const pending = isSubmitting || isGoogleLoading;

  // A signed-in visitor (including one returning from Google OAuth) goes
  // straight to the requested page, or home when no safe `next` is supplied.
  useEffect(() => {
    if (!session?.user) return;
    router.replace(resolvePostSignInPath(searchParams.get("next")));
  }, [router, searchParams, session]);

  const onSubmit = async (values: SignInValues) => {
    setFormAlert(null);
    const email = values.email.trim().toLowerCase();

    let result: Awaited<ReturnType<typeof signIn.email>>;
    try {
      result = await signIn.email({
        email,
        password: values.password,
      });
    } catch {
      const alert: AuthFormAlertState = {
        title: "We couldn't sign you in",
        message:
          "The service is unavailable right now. Check your connection and try again.",
        showRetry: true,
      };
      setFormAlert(alert);
      toastManager.add({
        title: alert.title,
        description: alert.message,
        type: "error",
      });
      return;
    }

    if (result.error) {
      const mapped = mapSignInError(result.error);
      setFormAlert(mapped);
      toastManager.add({
        title: mapped.title,
        description: mapped.message,
        type: "error",
      });
      return;
    }

    const signedInAs = result.data?.user?.email ?? email;
    const destination = resolvePostSignInPath(searchParams.get("next"));
    setIsRedirecting(true);
    reset();
    toastManager.add({
      title: "Signed in",
      description: `Welcome back. You are signed in as ${signedInAs}.`,
      type: "success",
    });
    router.replace(destination);
  };

  if (sessionPending || isRedirecting || session?.user) {
    return (
      <div className="animate-pulse motion-reduce:animate-none">
        <AuthSkeleton />
      </div>
    );
  }

  return (
    <AuthForm
      title="Welcome back"
      description="Sign in to follow your bookings, payments and event progress in one place."
      notice={
        registered ? (
          <Alert variant="success">
            <CircleCheckIcon aria-hidden="true" />
            <AlertTitle>Account created</AlertTitle>
            <AlertDescription>
              Sign in with your new email and password to continue.
            </AlertDescription>
          </Alert>
        ) : null
      }
      alert={formAlert}
      onRetry={() => {
        setFormAlert(null);
        void handleSubmit(onSubmit)();
      }}
      retryDisabled={pending}
      onSubmit={handleSubmit(onSubmit)}
      footer={
        <>
          <FieldSeparator className="my-0">Or</FieldSeparator>

          <GoogleAuthButton
            mode="sign-in"
            callbackURL={authPageHref("/signin", { next: nextParam })}
            disabled={pending}
            onAlert={setFormAlert}
            onPendingChange={setIsGoogleLoading}
          />

          <p className="text-center text-sm leading-6 text-muted-foreground">
            New to CaterPro?{" "}
            <Link
              href={authPageHref("/signup", { next: nextParam })}
              className="rounded-sm font-semibold text-peacock underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none"
            >
              Create an account
            </Link>
          </p>
        </>
      }
    >
      <FieldGroup className="gap-4">
        <AuthTextField
          id="email"
          label={
            <>
              Email address
              <span className="font-normal text-muted-foreground">
                (required)
              </span>
            </>
          }
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          error={errors.email?.message}
          disabled={pending}
          {...register("email")}
        />

        <PasswordField
          id="password"
          label={
            <>
              Password
              <span className="font-normal text-muted-foreground">
                (required)
              </span>
            </>
          }
          autoComplete="current-password"
          placeholder="Enter your password"
          required
          error={errors.password?.message}
          showLabel="Show password"
          hideLabel="Hide password"
          disabled={pending}
          {...register("password")}
        />
      </FieldGroup>

      <AuthSubmitButton loading={isSubmitting} disabled={pending}>
        Sign in
      </AuthSubmitButton>
    </AuthForm>
  );
}
