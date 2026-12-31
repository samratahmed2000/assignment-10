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
        className="ml-1 inline-block size-2 self-start rounded-full bg-marigold mt-[0.12em]"
      />
    </span>
  );
}
