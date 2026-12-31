"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRightIcon,
  CircleAlertIcon,
  EyeIcon,
  EyeOffIcon,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useToastManager } from "@/components/ui/toast";
import { signIn, signOut } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export type AuthFormAlertState = {
  title: string;
  message: string;
  showRetry: boolean;
};

type AuthFormProps = {
  title: string;
  description: React.ReactNode;
  alert: AuthFormAlertState | null;
  onRetry?: () => void;
  retryDisabled?: boolean;
  onSubmit: React.FormEventHandler<HTMLFormElement>;
  footer?: React.ReactNode;
  children: React.ReactNode;
};

/**
 * Shared auth form shell: heading, inline error alert with optional Retry,
 * the form element, and optional footer (separator, Google button, links).
 */
export function AuthForm({
  title,
  description,
  alert,
  onRetry,
  retryDisabled,
  onSubmit,
  footer,
  children,
}: AuthFormProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-[1.875rem] leading-[1.2] font-semibold tracking-[-0.02em] text-foreground md:text-[2.25rem] md:leading-[1.14] md:tracking-[-0.025em]">
          {title}
        </h1>
        <p className="text-sm leading-6 text-muted-foreground">{description}</p>
      </div>

      {alert && (
        <Alert variant="destructive">
          <CircleAlertIcon aria-hidden="true" />
          <AlertTitle>{alert.title}</AlertTitle>
          <AlertDescription className="flex flex-col items-start gap-2">
            <span>{alert.message}</span>
            {alert.showRetry && onRetry && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={onRetry}
                disabled={retryDisabled}
              >
                Retry
              </Button>
            )}
          </AlertDescription>
        </Alert>
      )}

      <form
        onSubmit={onSubmit}
        noValidate
        className="flex flex-col gap-6"
      >
        {children}
      </form>

      {footer}
    </div>
  );
}

type AuthTextFieldProps = React.ComponentProps<typeof Input> & {
  id: string;
  label: React.ReactNode;
  error?: string;
  description?: React.ReactNode;
};

/** Labelled text input with inline description and error wiring. */
export function AuthTextField({
  id,
  label,
  error,
  description,
  ...props
}: AuthTextFieldProps) {
  const helpId = description ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy =
    [helpId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        {...props}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
      />
      {description && <FieldDescription id={helpId}>{description}</FieldDescription>}
      {error && <FieldError id={errorId} errors={[{ message: error }]} />}
    </Field>
  );
}

type PasswordFieldProps = React.ComponentProps<typeof Input> & {
  id: string;
  label: React.ReactNode;
  error?: string;
  description?: React.ReactNode;
  showLabel: string;
  hideLabel: string;
};

/** Password input with an accessible show/hide toggle. */
export function PasswordField({
  id,
  label,
  error,
  description,
  showLabel,
  hideLabel,
  disabled,
  className,
  ...props
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const helpId = description ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy =
    [helpId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="relative">
        <Input
          {...props}
          id={id}
          type={visible ? "text" : "password"}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn("pr-12", className)}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={() => setVisible((value) => !value)}
          disabled={disabled}
          aria-label={visible ? hideLabel : showLabel}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 rounded-l-none text-muted-foreground hover:bg-woven-sand hover:text-foreground focus-visible:ring-offset-card"
        >
          {visible ? (
            <EyeOffIcon aria-hidden="true" />
          ) : (
            <EyeIcon aria-hidden="true" />
          )}
        </Button>
      </div>
      {description && <FieldDescription id={helpId}>{description}</FieldDescription>}
      {error && <FieldError id={errorId} errors={[{ message: error }]} />}
    </Field>
  );
}

type AuthSubmitButtonProps = React.ComponentProps<typeof Button> & {
  loading?: boolean;
};

/** Pill submit button shared by sign-in and sign-up. */
export function AuthSubmitButton({
  loading = false,
  children,
  className,
  ...props
}: AuthSubmitButtonProps) {
  return (
    <Button
      type="submit"
      size="lg"
      {...props}
      aria-busy={loading}
      className={cn(
        "w-full rounded-full border-ink/10 bg-marigold-soft text-xs font-extrabold tracking-[0.08em] text-ink uppercase hover:bg-woven-sand focus-visible:ring-offset-card sm:text-[0.8125rem]",
        className
      )}
    >
      {loading && <Spinner aria-hidden="true" />}
      <span>{children}</span>
    </Button>
  );
}

type GoogleAuthButtonProps = {
  mode: "sign-up" | "sign-in";
  disabled?: boolean;
  onAlert: (alert: AuthFormAlertState | null) => void;
  onPendingChange?: (pending: boolean) => void;
};

/** Google social action with unavailable/error feedback and redirect loading state. */
export function GoogleAuthButton({
  mode,
  disabled,
  onAlert,
  onPendingChange,
}: GoogleAuthButtonProps) {
  const toastManager = useToastManager();
  const [loading, setLoading] = useState(false);
  const noun = mode === "sign-up" ? "sign-up" : "sign-in";

  const updateLoading = (value: boolean) => {
    setLoading(value);
    onPendingChange?.(value);
  };

  // If the visitor returns from Google via browser Back, clear the
  // redirected loading state instead of leaving the button stuck busy.
  useEffect(() => {
    const handlePageShow = () => {
      setLoading(false);
      onPendingChange?.(false);
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, [onPendingChange]);

  const handleClick = async () => {
    onAlert(null);
    updateLoading(true);
    try {
      const result = await signIn.social({
        provider: "google",
        // Return to the auth page so the signed-in state and sign-out action
        // stay visible until role dashboards exist.
        callbackURL: mode === "sign-up" ? "/signup" : "/signin",
      });
      if (result.error) {
        const unavailable =
          result.error.code === "PROVIDER_NOT_FOUND" ||
          result.error.code === "CLIENT_ID_AND_SECRET_REQUIRED";
        const alert: AuthFormAlertState = {
          title: `Google ${noun} unavailable`,
          message: unavailable
            ? `Google ${noun} isn't available right now. ${
                mode === "sign-up"
                  ? "Create an account with your email and password instead."
                  : "Use your email and password instead."
              }`
            : `We couldn't start Google ${noun}. Please try again.`,
          showRetry: false,
        };
        onAlert(alert);
        toastManager.add({
          title: alert.title,
          description: alert.message,
          type: "error",
        });
        updateLoading(false);
      }
      // On success the BetterAuth client redirects to Google; keep the loading state.
    } catch {
      const alert: AuthFormAlertState = {
        title: `Google ${noun} unavailable`,
        message: `We couldn't reach the ${noun} service. Check your connection and try again.`,
        showRetry: false,
      };
      onAlert(alert);
      toastManager.add({
        title: alert.title,
        description: alert.message,
        type: "error",
      });
      updateLoading(false);
    }
  };

  return (
    <Button
      type="button"
      variant="secondary"
      size="lg"
      className="w-full rounded-full focus-visible:ring-offset-card"
      onClick={handleClick}
      disabled={disabled || loading}
      aria-busy={loading}
    >
      {loading ? (
        <Spinner aria-hidden="true" />
      ) : (
        <span
          aria-hidden="true"
          className="flex size-5 items-center justify-center rounded-full border border-current text-xs leading-none font-bold"
        >
          G
        </span>
      )}
      <span>Continue with Google</span>
    </Button>
  );
}

/** Session-check skeleton shown while BetterAuth resolves the current session. */
export function AuthSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <span className="sr-only" role="status">
        Checking your session
      </span>
      <div className="flex flex-col gap-3" aria-hidden="true">
        <div className="h-8 w-3/4 rounded-sm bg-muted" />
        <div className="h-4 w-full rounded-sm bg-muted" />
        <div className="h-4 w-5/6 rounded-sm bg-muted" />
      </div>
      <div className="flex flex-col gap-4" aria-hidden="true">
        {[0, 1, 2].map((item) => (
          <div key={item} className="flex flex-col gap-2">
            <div className="h-4 w-24 rounded-sm bg-muted" />
            <div className="h-11 w-full rounded-md bg-muted" />
          </div>
        ))}
      </div>
      <div className="h-12 w-full rounded-md bg-muted" aria-hidden="true" />
    </div>
  );
}

type AuthStatusPanelProps = {
  icon?: React.ReactNode;
  title: string;
  description: React.ReactNode;
  children?: React.ReactNode;
};

/** Heading + supporting copy shell for post-auth and already-signed-in states. */
export function AuthStatusPanel({
  icon,
  title,
  description,
  children,
}: AuthStatusPanelProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        {icon}
        <h1 className="font-heading text-[1.875rem] leading-[1.2] font-semibold tracking-[-0.02em] text-foreground md:text-[2.25rem] md:leading-[1.14] md:tracking-[-0.025em]">
          {title}
        </h1>
        <p className="text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
  );
}

/** Go-home link plus sign-out action for signed-in states on auth pages. */
export function SignedInActions({
  onSignedOut,
}: {
  onSignedOut?: () => void;
}) {
  const toastManager = useToastManager();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      const { error } = await signOut();
      if (error) {
        toastManager.add({
          title: "Couldn't sign out",
          description: "Please try again.",
          type: "error",
        });
      } else {
        toastManager.add({
          title: "Signed out",
          description: "You can now use a different account.",
          type: "success",
        });
        onSignedOut?.();
      }
    } catch {
      toastManager.add({
        title: "Couldn't sign out",
        description: "Check your connection and try again.",
        type: "error",
      });
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <Link
        href="/"
        className={cn(buttonVariants({ size: "lg" }), "w-full rounded-full")}
      >
        Go to home
        <ArrowRightIcon aria-hidden="true" />
      </Link>
      <Button
        type="button"
        variant="secondary"
        size="lg"
        className="w-full rounded-full"
        onClick={handleSignOut}
        disabled={isSigningOut}
        aria-busy={isSigningOut}
      >
        {isSigningOut && <Spinner aria-hidden="true" />}
        <span>Sign out</span>
      </Button>
    </div>
  );
}
