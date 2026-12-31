import { cn } from "@/lib/utils";

type ProgrammeRuleProps = {
  className?: string;
};

/**
 * Programme Rule: 2px Deep Peacock line above a 4px gap and a 1px Marigold line,
 * capped at the left by an 8px Marigold dot (docs/DESIGN.md).
 */
export function ProgrammeRule({ className }: ProgrammeRuleProps) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex items-center gap-2", className)}
    >
      <span className="size-2 shrink-0 rounded-full bg-marigold" />
      <span className="flex w-16 flex-col gap-1">
        <span className="h-0.5 w-full rounded-full bg-primary" />
        <span className="h-px w-full bg-marigold" />
      </span>
    </span>
  );
}
