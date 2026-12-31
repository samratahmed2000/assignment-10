"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRightIcon,
  CheckIcon,
  CircleAlertIcon,
} from "lucide-react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  newsletterSchema,
  type NewsletterValues,
} from "@/lib/validators/newsletter";

/**
 * Footer newsletter form. Required to be UI-only (FR-041 / RST-011):
 * submitting validates locally, shows an honest inline acknowledgement and
 * makes no network request or storage write.
 */
export function NewsletterForm() {
  const [acknowledged, setAcknowledged] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NewsletterValues>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: { email: "" },
    mode: "onTouched",
  });

  const onSubmit = () => {
    // UI-only by requirement: no fetch, no storage, no subscription state.
    setAcknowledged(true);
    reset();
  };

  const error = errors.email?.message;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="mt-5 flex flex-col gap-3"
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="newsletter-email" className="text-service-white">
          Email address
        </Label>
        <Input
          id="newsletter-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={error ? true : undefined}
          aria-describedby={
            error
              ? "newsletter-email-hint newsletter-email-error"
              : "newsletter-email-hint"
          }
          className="border-input-line bg-service-white text-ink placeholder:text-muted-foreground focus-visible:border-focus-ring-on-dark focus-visible:ring-focus-ring-on-dark focus-visible:ring-offset-peacock"
          {...register("email", {
            onChange: () => {
              if (acknowledged) {
                setAcknowledged(false);
              }
            },
          })}
        />
      </div>

      {error ? (
        <p
          id="newsletter-email-error"
          role="alert"
          className="flex items-start gap-1.5 text-[0.8125rem] leading-[1.45] text-chili-soft"
        >
          <CircleAlertIcon
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0"
          />
          <span>{error}</span>
        </p>
      ) : null}

      <Button
        type="submit"
        className="w-full bg-marigold text-ink hover:bg-marigold/90 focus-visible:ring-focus-ring-on-dark focus-visible:ring-offset-peacock"
      >
        Subscribe
        <ArrowRightIcon aria-hidden="true" className="size-4" />
      </Button>

      <p
        id="newsletter-email-hint"
        className="text-[0.8125rem] leading-[1.45] text-service-white/70"
      >
        Preview only — newsletter delivery is not connected yet.
      </p>

      <div role="status" aria-live="polite">
        {acknowledged ? (
          <p
            id="newsletter-acknowledgement"
            className="flex items-start gap-2 rounded-md border border-service-white/20 bg-service-white/10 px-3 py-2.5 text-[0.8125rem] leading-[1.45] text-service-white"
          >
            <CheckIcon
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-marigold"
            />
            <span>
              Thanks! This is a preview — no email was saved or subscribed.
            </span>
          </p>
        ) : null}
      </div>
    </form>
  );
}
