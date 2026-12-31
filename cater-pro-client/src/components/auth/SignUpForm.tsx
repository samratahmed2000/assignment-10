"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheckIcon } from "lucide-react";
import {
  AuthForm,
  AuthSkeleton,
  AuthStatusPanel,
  AuthSubmitButton,
  AuthTextField,
  GoogleAuthButton,
  PasswordField,
  SignedInActions,
  type AuthFormAlertState,
} from "@/components/auth/AuthForm";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { FieldGroup, FieldSeparator, FieldSet } from "@/components/ui/field";
import { useToastManager } from "@/components/ui/toast";
import { signUp, useSession } from "@/lib/auth-client";
import { signUpSchema, type SignUpValues } from "@/lib/validators/auth";
import { AuthErrorShape, FieldName } from "@/types/auth";

function mapSignUpError(
  error: AuthErrorShape,
): AuthFormAlertState & { field?: FieldName } {
  const code = error.code ?? "";
  const message = error.message ?? "";

  if (
    code === "USER_ALREADY_EXISTS" ||
    code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL"
  ) {
    return {
      title: "Email already registered",
      message:
        "An account with this email already exists. Sign in instead or use another email.",
      showRetry: false,
      field: "email",
    };
  }

  if (code === "INVALID_EMAIL") {
    return {
      title: "Check your email address",
      message: "Enter a valid email address.",
      showRetry: false,
      field: "email",
    };
  }

  if (
    code === "PASSWORD_TOO_SHORT" ||
    code === "PASSWORD_TOO_LONG" ||
    code === "PASSWORD_TOO_WEAK"
  ) {
    return {
      title: "Check your password",
      message:
        "Password must be 8–128 characters and include an uppercase letter, a lowercase letter and a number.",
      showRetry: false,
      field: "password",
    };
  }

  if (code === "INVALID_NAME") {
    return {
      title: "Check your name",
      message: "Name must be between 2 and 80 characters.",
      showRetry: false,
      field: "name",
    };
  }

  if (code === "VALIDATION_ERROR") {
    if (/email/i.test(message)) {
      return {
        title: "Check your email address",
        message: "Enter a valid email address.",
        showRetry: false,
        field: "email",
      };
    }
    if (/phone/i.test(message)) {
      return {
        title: "Check your phone number",
        message: "Enter a valid phone number or leave the field blank.",
        showRetry: false,
        field: "phone",
      };
    }
    if (/address/i.test(message)) {
      return {
        title: "Check your address",
        message: "Address must be 200 characters or fewer.",
        showRetry: false,
        field: "address",
      };
    }
    return {
      title: "Check your details",
      message:
        message ||
        "Some details need attention. Review the form and try again.",
      showRetry: false,
    };
  }

  if (code === "INVALID_ORIGIN") {
    return {
      title: "Sign-up unavailable here",
      message:
        "This address isn't allowed to create accounts. Open CaterPro from its official site and try again.",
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
      title: "We couldn't create your account",
      message:
        "The service is unavailable right now. Check your connection and try again.",
      showRetry: true,
    };
  }

  return {
    title: "We couldn't create your account",
    message: "Check your details and try again.",
    showRetry: true,
  };
}

export function SignUpForm() {
  const toastManager = useToastManager();
  const { data: session, isPending: sessionPending } = useSession();
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [formAlert, setFormAlert] = useState<AuthFormAlertState | null>(null);
  const [signedUpEmail, setSignedUpEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      phone: "",
      address: "",
    },
    mode: "onTouched",
  });

  const pending = isSubmitting || isGoogleLoading;

  const onSubmit = async (values: SignUpValues) => {
    setFormAlert(null);
    const phone = values.phone?.trim();
    const address = values.address?.trim();

    let result: Awaited<ReturnType<typeof signUp.email>>;
    try {
      result = await signUp.email({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
        ...(phone ? { phone } : {}),
        ...(address ? { address } : {}),
        callbackURL: "/",
      });
    } catch {
      const alert: AuthFormAlertState = {
        title: "We couldn't create your account",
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
      const mapped = mapSignUpError(result.error);
      setFormAlert({
        title: mapped.title,
        message: mapped.message,
        showRetry: mapped.showRetry,
      });
      if (mapped.field) {
        setError(
          mapped.field,
          {
            type: "server",
            message: mapped.message,
          },
          { shouldFocus: true },
        );
      }
      toastManager.add({
        title: mapped.title,
        description: mapped.message,
        type: "error",
      });
      return;
    }

    const createdEmail =
      result.data?.user?.email ?? values.email.trim().toLowerCase();
    setSignedUpEmail(createdEmail);
    reset();
    toastManager.add({
      title: "Account created",
      description: `Welcome to CaterPro, ${values.name.trim().split(/\s+/)[0]}. Your Customer account is ready.`,
      type: "success",
    });
  };

  if (signedUpEmail) {
    return (
      <AuthStatusPanel
        icon={
          <span
            aria-hidden="true"
            className="flex size-12 items-center justify-center rounded-full bg-curry-soft text-curry-ink"
          >
            <CircleCheckIcon className="size-6" />
          </span>
        }
        title="Welcome to CaterPro"
        description="Your Customer account is ready and you are signed in. You can start planning your next event right away."
      >
        <Alert variant="success">
          <CircleCheckIcon aria-hidden="true" />
          <AlertTitle>Account created</AlertTitle>
          <AlertDescription>
            Signed in as {signedUpEmail} with the Customer role. Catering
            manager access is granted separately by a CaterPro admin.
          </AlertDescription>
        </Alert>

        <SignedInActions onSignedOut={() => setSignedUpEmail(null)} />
      </AuthStatusPanel>
    );
  }

  if (sessionPending) {
    return (
      <div className="animate-pulse motion-reduce:animate-none">
        <AuthSkeleton />
      </div>
    );
  }

  if (session?.user) {
    return (
      <AuthStatusPanel
        title="You're already signed in"
        description={
          <>
            You are signed in as{" "}
            <span className="font-semibold text-foreground">
              {session.user.email}
            </span>
            . Continue to the site, or sign out to create a different account.
          </>
        }
      >
        <SignedInActions />
      </AuthStatusPanel>
    );
  }

  return (
    <AuthForm
      title="Create your account"
      description="Plan events, book catering and follow every step of your service in one place."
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
            mode="sign-up"
            disabled={pending}
            onAlert={setFormAlert}
            onPendingChange={setIsGoogleLoading}
          />

          <p className="text-center text-sm leading-6 text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/signin"
              className="rounded-sm font-semibold text-peacock underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none"
            >
              Sign in
            </Link>
          </p>
        </>
      }
    >
      <FieldGroup className="gap-4">
        <AuthTextField
          id="name"
          label={
            <>
              Full name
              <span className="font-normal text-muted-foreground">
                (required)
              </span>
            </>
          }
          type="text"
          autoComplete="name"
          placeholder="Ayesha Rahman"
          required
          error={errors.name?.message}
          disabled={pending}
          {...register("name")}
        />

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
          autoComplete="new-password"
          placeholder="Create a password"
          required
          error={errors.password?.message}
          description="8–128 characters, including an uppercase letter, a lowercase letter and a number."
          showLabel="Show password"
          hideLabel="Hide password"
          disabled={pending}
          {...register("password")}
        />

        <PasswordField
          id="confirmPassword"
          label={
            <>
              Confirm password
              <span className="font-normal text-muted-foreground">
                (required)
              </span>
            </>
          }
          autoComplete="new-password"
          placeholder="Re-enter your password"
          required
          error={errors.confirmPassword?.message}
          showLabel="Show confirmed password"
          hideLabel="Hide confirmed password"
          disabled={pending}
          {...register("confirmPassword")}
        />
      </FieldGroup>

      <FieldSet className="gap-4">
        <FieldGroup className="gap-4">
          <AuthTextField
            id="phone"
            label={
              <>
                Phone number
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </>
            }
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+880 1712 345678"
            error={errors.phone?.message}
            disabled={pending}
            {...register("phone")}
          />

          <AuthTextField
            id="address"
            label={
              <>
                Address
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </>
            }
            type="text"
            autoComplete="street-address"
            placeholder="House, road, city"
            error={errors.address?.message}
            disabled={pending}
            {...register("address")}
          />
        </FieldGroup>
      </FieldSet>

      <AuthSubmitButton loading={isSubmitting} disabled={pending}>
        Create account
      </AuthSubmitButton>
    </AuthForm>
  );
}
