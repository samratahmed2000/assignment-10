import Image from "next/image";
import Link from "next/link";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CircleCheckIcon,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const Hero = () => {
  return (
    <section
      aria-labelledby="home-hero-heading"
      className="relative isolate overflow-hidden bg-background"
    >
      <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 lg:grid-cols-12 lg:gap-x-6 lg:px-8">
        {/* At lg the photo cell starts on the 12-column grid and extends past the
            container to the viewport's right edge: 568px = 1200/2 - 32px padding. */}
        <div className="relative order-1 aspect-video w-full overflow-hidden bg-woven-sand lg:order-2 lg:col-span-7 lg:aspect-auto lg:min-h-[680px] lg:w-[calc(100%+max(32px,50vw-568px))]">
          <Image
            src="/images/home/hero-celebration.jpg"
            alt="A warmly lit celebration table filled with floral arrangements, layered cakes and trays of desserts."
            fill
            preload
            fetchPriority="high"
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="object-cover object-[center_58%]"
          />
        </div>

        <div className="order-2 flex flex-col px-4 pt-8 pb-12 sm:px-6 sm:pt-10 sm:pb-14 lg:order-1 lg:col-span-5 lg:justify-between lg:px-0 lg:py-14 xl:py-16">
          <div>
            <p className="flex items-center gap-3 text-xs leading-[1.3] font-bold tracking-[0.08em] text-peacock uppercase">
              <span
                aria-hidden="true"
                className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-peacock text-[0.6875rem] font-bold tracking-[0.08em] text-service-white ring-2 ring-marigold ring-offset-2 ring-offset-background"
              >
                01
              </span>
              The Service Programme
            </p>

            <h1
              id="home-hero-heading"
              className="mt-5 font-heading text-[2.5rem] leading-[1.08] font-semibold tracking-[-0.025em] text-balance text-ink lg:text-[3.5rem] lg:leading-[1.04] lg:tracking-[-0.03em]"
            >
              Catering for events, in perfect order.
            </h1>

            <p className="mt-5 max-w-[44ch] text-base leading-[1.6] text-pretty text-muted-foreground">
              Compare event catering packages, menus and clear prices in one
              place, then pay only after the service is delivered.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:flex-col">
              <Link
                href="/packages"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "group w-full sm:w-auto lg:w-full",
                )}
              >
                Explore Catering Services
                <ArrowRightIcon
                  aria-hidden="true"
                  className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none"
                />
              </Link>
              <Link
                href="/"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "group w-full sm:w-auto lg:w-full",
                )}
              >
                Become a Catering Partner
                <ArrowUpRightIcon
                  aria-hidden="true"
                  className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                />
              </Link>
            </div>
          </div>

          <div className="mt-10 flex items-center gap-4">
            <div className="-rotate-3 flex size-24 shrink-0 flex-col items-center justify-center rounded-full bg-marigold px-2 text-center text-ink">
              <CircleCheckIcon aria-hidden="true" className="size-4" />
              <span className="mt-0.5 text-[0.6875rem] leading-[1.2] font-extrabold tracking-[0.06em] uppercase">
                Pay after
                <br />
                completion
              </span>
            </div>
            <p className="max-w-[24ch] text-[0.8125rem] leading-[1.45] text-muted-foreground">
              One clear total. Nothing to pay until your event is served.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
