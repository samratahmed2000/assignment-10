"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDownIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MenuIcon,
} from "lucide-react";
import { Wordmark } from "@/components/shared/Wordmark";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useToastManager } from "@/components/ui/toast";
import { signOut, useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
] as const;

const DASHBOARD_BY_ROLE: Record<string, string> = {
  customer: "/dashboard/customer",
  manager: "/dashboard/manager",
  admin: "/dashboard/admin",
};

const ROLE_LABELS: Record<string, string> = {
  customer: "Customer",
  manager: "Catering Manager",
  admin: "Admin",
};

const FOCUS_RING_OFFSET = "focus-visible:ring-offset-service-white";

function isNavActive(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getInitials(name?: string | null, email?: string | null) {
  const display = (name ?? "").trim();
  const parts = display.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  const single = parts[0]?.[0] ?? email?.trim()?.[0] ?? "C";
  return single.toUpperCase();
}

type NavbarUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
};

function UserAvatar({
  user,
  className,
}: {
  user: NavbarUser;
  className?: string;
}) {
  return (
    <Avatar className={cn("shrink-0", className)} aria-hidden="true">
      {user.image ? <AvatarImage src={user.image} alt="" /> : null}
      <AvatarFallback className="bg-marigold-soft text-sm font-bold text-marigold-ink">
        {getInitials(user.name, user.email)}
      </AvatarFallback>
    </Avatar>
  );
}

function Brand({
  onNavigate,
  onPaper = false,
  className,
}: {
  onNavigate?: () => void;
  onPaper?: boolean;
  className?: string;
}) {
  return (
    <Link
      href="/"
      onClick={onNavigate}
      aria-label="CaterPro home"
      className={cn(
        "inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none",
        onPaper
          ? "focus-visible:ring-offset-programme-paper"
          : FOCUS_RING_OFFSET,
        className,
      )}
    >
      <span className="relative size-10 shrink-0 overflow-hidden rounded-xl bg-service-white ring-1 ring-border-sand/80 lg:size-11">
        <Image
          src="/logo.jpg"
          alt=""
          fill
          sizes="44px"
          className="scale-[1.55] object-cover"
        />
      </span>
      <Wordmark className="text-[1.375rem] text-ink" />
    </Link>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const { data: session, isPending: sessionPending } = useSession();
  const toastManager = useToastManager();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const sheetTitleRef = useRef<HTMLHeadingElement>(null);

  const user = session?.user as NavbarUser | undefined;
  const displayName =
    user?.name?.trim() || user?.email?.split("@")[0] || "Account";
  const role = user?.role ?? "customer";
  const roleLabel = ROLE_LABELS[role] ?? "Customer";
  const dashboardHref = DASHBOARD_BY_ROLE[role] ?? "/";

  const handleSignOut = async () => {
    if (isSigningOut) {
      return false;
    }
    setIsSigningOut(true);
    try {
      const { error } = await signOut();
      if (error) {
        toastManager.add({
          title: "Couldn't log out",
          description: "Please try again.",
          type: "error",
        });
        return false;
      }
      toastManager.add({
        title: "Logged out",
        description: "You have been logged out securely.",
        type: "success",
      });
      return true;
    } catch {
      toastManager.add({
        title: "Couldn't log out",
        description: "Check your connection and try again.",
        type: "error",
      });
      return false;
    } finally {
      setIsSigningOut(false);
    }
  };

  const handleMobileSignOut = async () => {
    const signedOut = await handleSignOut();
    if (signedOut) {
      setMobileOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 h-16 w-full border-b border-border-sand bg-service-white lg:h-[72px]">
      <div className="mx-auto flex h-full w-full max-w-[1200px] items-center gap-4 px-4 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-8 lg:px-8">
        <Brand className="lg:justify-self-start" />

        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((item) => {
            const active = isNavActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative inline-flex min-h-11 items-center rounded-sm text-[0.9375rem] leading-[1.4] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none",
                  FOCUS_RING_OFFSET,
                  active
                    ? "text-peacock after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-marigold"
                    : "text-ink hover:text-peacock",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-0 lg:justify-self-end">
          {sessionPending ? (
            <>
              <span className="sr-only" role="status">
                Checking your session
              </span>
              <Skeleton
                aria-hidden="true"
                className="size-9 shrink-0 rounded-full bg-woven-sand motion-reduce:animate-none lg:hidden"
              />
              <div
                aria-hidden="true"
                className="hidden items-center gap-2 lg:flex"
              >
                <Skeleton className="h-11 w-[76px] rounded-md bg-woven-sand motion-reduce:animate-none" />
                <Skeleton className="h-11 w-[98px] rounded-md bg-woven-sand motion-reduce:animate-none" />
              </div>
            </>
          ) : user ? (
            <div className="hidden lg:flex lg:items-center">
              <DropdownMenu open={profileOpen} onOpenChange={setProfileOpen}>
                <DropdownMenuTrigger
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      className="h-11 gap-1.5 rounded-full px-2.5 text-ink hover:bg-woven-sand aria-expanded:bg-woven-sand"
                      aria-label={`Open account menu for ${displayName}`}
                    />
                  }
                >
                  <UserAvatar user={user} className="size-9" />
                  <ChevronDownIcon
                    aria-hidden="true"
                    className="size-4 text-muted-foreground transition-transform group-data-[popup-open]/button:rotate-180"
                  />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  sideOffset={8}
                  className="w-64 p-1.5"
                >
                  <div className="flex items-center gap-3 px-2 py-2">
                    <UserAvatar user={user} className="size-10" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        {displayName}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <p className="px-2 pb-2 text-[0.6875rem] font-bold tracking-[0.08em] text-peacock uppercase">
                    {roleLabel}
                  </p>
                  <DropdownMenuSeparator className="my-1.5" />
                  <DropdownMenuItem
                    render={<Link href={dashboardHref} />}
                    onClick={() => setProfileOpen(false)}
                    className="min-h-11 cursor-pointer gap-2.5 px-2.5 text-sm font-medium text-ink focus:bg-woven-sand focus:text-ink"
                  >
                    <LayoutDashboardIcon
                      aria-hidden="true"
                      className="text-peacock"
                    />
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={isSigningOut}
                    onClick={() => {
                      setProfileOpen(false);
                      void handleSignOut();
                    }}
                    className="min-h-11 cursor-pointer gap-2.5 px-2.5 text-sm font-medium text-ink focus:bg-woven-sand focus:text-ink"
                  >
                    {isSigningOut ? (
                      <Spinner aria-hidden="true" />
                    ) : (
                      <LogOutIcon aria-hidden="true" />
                    )}
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <div className="hidden items-center gap-2 lg:flex">
              <Link
                href="/signin"
                className={cn(
                  buttonVariants({ variant: "ghost" }),
                  FOCUS_RING_OFFSET,
                )}
              >
                Login
              </Link>
              <Link
                href="/signup"
                className={cn(
                  buttonVariants({ variant: "default" }),
                  FOCUS_RING_OFFSET,
                )}
              >
                Register
              </Link>
            </div>
          )}

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="rounded-md text-ink hover:bg-woven-sand lg:hidden"
                  aria-label="Open navigation menu"
                />
              }
            >
              <MenuIcon aria-hidden="true" className="size-5" />
            </SheetTrigger>
            <SheetContent
              side="right"
              initialFocus={sheetTitleRef}
              className="gap-0 border-l border-border-sand bg-programme-paper p-0 data-[side=right]:w-[min(88vw,360px)] data-[side=right]:sm:max-w-[360px]"
            >
              <SheetHeader className="border-b border-border-sand px-5 py-4 pr-16">
                <SheetTitle
                  ref={sheetTitleRef}
                  tabIndex={-1}
                  className="sr-only outline-none"
                >
                  Navigation menu
                </SheetTitle>
                <SheetDescription className="sr-only">
                  CaterPro site links and account actions
                </SheetDescription>
                <Brand onPaper onNavigate={() => setMobileOpen(false)} />
              </SheetHeader>

              <div className="flex flex-1 flex-col overflow-y-auto">
                {!sessionPending && user ? (
                  <div className="px-5 pt-5">
                    <div className="flex items-center gap-3 rounded-xl border border-border-sand bg-service-white p-3.5">
                      <UserAvatar user={user} className="size-11" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">
                          {displayName}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                        <p className="mt-1 text-[0.6875rem] leading-none font-bold tracking-[0.08em] text-peacock uppercase">
                          {roleLabel}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : null}

                <nav
                  aria-label="Mobile primary"
                  className="flex flex-col gap-1 px-3 py-5"
                >
                  {NAV_LINKS.map((item) => {
                    const active = isNavActive(pathname, item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex min-h-12 items-center justify-between gap-3 rounded-md px-3 text-[0.9375rem] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-programme-paper focus-visible:outline-none",
                          active
                            ? "bg-service-white text-peacock ring-1 ring-border-sand"
                            : "text-ink hover:bg-service-white/70",
                        )}
                      >
                        <span>{item.label}</span>
                        {active ? (
                          <span
                            aria-hidden="true"
                            className="size-2 rounded-full bg-marigold"
                          />
                        ) : null}
                      </Link>
                    );
                  })}
                </nav>

                <SheetFooter className="mt-auto border-t border-border-sand p-5">
                  {sessionPending ? (
                    <div aria-hidden="true" className="flex flex-col gap-2">
                      <Skeleton className="h-12 w-full rounded-md bg-woven-sand motion-reduce:animate-none" />
                      <Skeleton className="h-12 w-full rounded-md bg-woven-sand motion-reduce:animate-none" />
                    </div>
                  ) : user ? (
                    <div className="flex flex-col gap-2">
                      <Link
                        href={dashboardHref}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          buttonVariants({ size: "lg" }),
                          "w-full focus-visible:ring-offset-programme-paper",
                        )}
                      >
                        <LayoutDashboardIcon aria-hidden="true" />
                        Dashboard
                      </Link>
                      <Button
                        type="button"
                        variant="ghost"
                        size="lg"
                        className="w-full gap-2 text-ink hover:bg-woven-sand focus-visible:ring-offset-programme-paper"
                        onClick={() => void handleMobileSignOut()}
                        disabled={isSigningOut}
                        aria-busy={isSigningOut}
                      >
                        {isSigningOut ? (
                          <Spinner aria-hidden="true" />
                        ) : (
                          <LogOutIcon aria-hidden="true" />
                        )}
                        <span>{isSigningOut ? "Logging out…" : "Logout"}</span>
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <Link
                        href="/signin"
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          buttonVariants({ variant: "ghost", size: "lg" }),
                          "w-full focus-visible:ring-offset-programme-paper",
                        )}
                      >
                        Login
                      </Link>
                      <Link
                        href="/signup"
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          buttonVariants({ variant: "default", size: "lg" }),
                          "w-full focus-visible:ring-offset-programme-paper",
                        )}
                      >
                        Register
                      </Link>
                    </div>
                  )}
                </SheetFooter>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
