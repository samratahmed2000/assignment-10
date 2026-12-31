import { cn } from "@/lib/utils";
import { MarkProps } from "@/types/auth";
import Link from "next/link";

/** Wavy line mark borrowed from the CaterPro cover artwork. */
export function Squiggle({ className }: MarkProps) {
  return (
    <svg
      viewBox="0 0 88 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-[72px]", className)}
    >
      <path
        d="M4 14C10 3 17 3 23 14S36 25 42 14S55 3 61 14S74 25 84 14"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Four-point sparkle mark borrowed from the CaterPro cover artwork. */
export function Sparkle({ className }: MarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={cn("size-4", className)}
    >
      <path d="M12 0c1.1 8 4 10.9 12 12-8 1.1-10.9 4-12 12-1.1-8-4-10.9-12-12 8-1.1 10.9-4 12-12Z" />
    </svg>
  );
}

/** Line-art cloche mark for the poster panel; inherits colour via currentColor. */
export function ClocheMark({ className }: MarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <g
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M8 46h48" />
        <path d="M16 46a16 16 0 0 1 32 0" />
        <path d="M32 30v-6" />
        <circle cx="32" cy="21.5" r="2.5" />
        <path d="M30 46l-2 7M34 46l2 7M22 53h20" />
      </g>
      <path
        d="M50 10c.8 5 2.4 6.6 7.4 7.4-5 .8-6.6 2.4-7.4 7.4-.8-5-2.4-6.6-7.4-7.4 5-.8 6.6-2.4 7.4-7.4Z"
        fill="currentColor"
      />
      <path
        d="M12 16c.5 3 1.4 4 4.4 4.4-3 .5-4 1.4-4.4 4.4-.5-3-1.4-4-4.4-4.4 3-.5 4-1.4 4.4-4.4Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function AuthPoster() {
  return (
    <aside
      aria-label="About CaterPro"
      className="relative isolate mx-auto flex w-full max-w-[440px] flex-col overflow-hidden rounded-2xl border border-border bg-woven-sand/55 p-6 pb-24 sm:p-8 sm:pb-28 lg:sticky lg:top-8 lg:mx-0 lg:h-[calc(100svh-4rem)] lg:max-h-[860px] lg:min-h-[660px] lg:max-w-none lg:p-10 lg:pb-10 xl:p-12 xl:pb-12"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 -right-20 size-64 rounded-full bg-service-white/70 sm:size-80" />
        <div className="absolute -bottom-24 -left-20 size-56 rounded-full bg-marigold-soft/60 sm:size-64" />
        <div className="absolute -right-24 -bottom-36 size-72 rounded-full bg-primary sm:size-80 lg:-right-28 lg:-bottom-72 lg:size-[520px] xl:size-[560px]" />
        <Sparkle className="absolute top-24 right-8 size-4 text-marigold sm:right-10 lg:top-28 lg:right-12" />
        <Sparkle className="absolute top-32 right-16 size-3 text-curry-leaf sm:right-20 lg:top-36 lg:right-24" />
      </div>

      <ClocheMark className="pointer-events-none absolute right-4 bottom-3 size-20 text-service-white/25 lg:hidden" />
      <ClocheMark className="pointer-events-none absolute right-6 bottom-4 hidden size-36 text-service-white/20 lg:block xl:right-8 xl:size-40" />

      <div className="relative z-10 flex items-center justify-between gap-4">
        <p className="text-xs leading-[1.3] font-bold tracking-[0.08em] text-ink uppercase">
          The Service Programme
        </p>
        <Squiggle className="w-14 text-marigold sm:w-[72px]" />
      </div>

      <div className="relative z-10 mt-6 flex flex-col items-start gap-4 sm:mt-8 lg:mt-10">
        <p className="font-sans text-[1.75rem] leading-[0.95] font-extrabold tracking-[-0.03em] text-ink uppercase sm:text-[3.25rem] sm:leading-[0.92] sm:tracking-[-0.035em] lg:text-[2.9rem] xl:text-[3.75rem]">
          Culinary artistry meets unparalleled service.
        </p>
        <p className="hidden max-w-[40ch] text-base leading-[1.55] text-muted-foreground sm:block">
          <span className="font-bold text-ink">
            Transform your events into unforgettable experiences.
          </span>{" "}
          Plan every course, guest and detail in one place — and pay only after
          the service is delivered.
        </p>

        <p className="mt-1 inline-flex min-h-11 items-center justify-center rounded-full border border-ink/10 bg-marigold-soft px-4 py-2.5 text-center text-[0.6875rem] leading-[1.25] font-extrabold tracking-[0.06em] text-ink uppercase transition-colors hover:bg-woven-sand focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none sm:px-5 sm:text-xs">
          Reserve your culinary experience
        </p>
      </div>

      <div className="relative z-10 mt-auto hidden pt-8 lg:block">
        <div className="flex size-28 items-center justify-center rounded-full border border-ink/10 bg-service-white shadow-card xl:size-32">
          <ClocheMark className="size-14 text-ink xl:size-16" />
        </div>
      </div>
    </aside>
  );
}
