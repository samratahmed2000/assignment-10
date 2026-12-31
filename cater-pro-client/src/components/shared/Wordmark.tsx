import { cn } from "@/lib/utils";
import { WordmarkProps } from "@/types/auth";

export function Wordmark({ className }: WordmarkProps) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline font-heading text-xl leading-none font-semibold tracking-[-0.02em]",
        className,
      )}
    >
      CaterPro
      <span
        aria-hidden="true"
        className="ml-0.5 inline-block size-2 self-end rounded-full bg-marigold"
      />
    </span>
  );
}
