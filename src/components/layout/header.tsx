"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarCheck,
  ChevronDown,
  FolderKanban,
  LogIn,
  LogOut,
  Menu,
  PlusCircle,
  Search,
  UserCircle,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { useAuth } from "@/components/providers/auth-provider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  MAIN_NAV_ITEMS,
  USER_DROPDOWN_ITEMS,
  type NavItem,
  type PrivateNavItem,
} from "@/config/navigation";
import { cn } from "@/lib/utils";

function PrivateMenuIcon({ icon }: { icon: PrivateNavItem["icon"] }) {
  switch (icon) {
    case "create":
      return <PlusCircle className="size-4 text-primary" aria-hidden="true" />;
    case "manage":
      return (
        <FolderKanban className="size-4 text-primary" aria-hidden="true" />
      );
    case "joined":
      return (
        <CalendarCheck className="size-4 text-primary" aria-hidden="true" />
      );
    case "profile":
      return <UserCircle className="size-4 text-primary" aria-hidden="true" />;
  }
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function isNavActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (href.startsWith("/#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function DesktopNavLink({ item }: { item: NavItem }) {
  const pathname = usePathname();
  const active = isNavActive(pathname, item.href);

  return (
    <Link
      href={item.href}
      className={cn(
        "relative rounded-lg px-3.5 py-2 text-[14.5px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active
          ? "font-semibold text-primary"
          : "text-foreground/80 hover:bg-accent/60 hover:text-primary",
      )}
    >
      {item.label}
      {active && (
        <span
          aria-hidden="true"
          className="absolute inset-x-3.5 -bottom-[19px] h-[2.5px] rounded-full bg-primary"
        />
      )}
    </Link>
  );
}

function MobileNavLink({ item }: { item: NavItem }) {
  const pathname = usePathname();
  const active = isNavActive(pathname, item.href);

  return (
    <SheetClose
      render={
        <Link
          href={item.href}
          className={cn(
            "flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
            active
              ? "bg-primary/12 font-semibold text-primary"
              : "text-foreground/85 hover:bg-accent hover:text-primary",
          )}
        />
      }
    >
      {item.label}
    </SheetClose>
  );
}

export function Header() {
  const { user, isAuthenticated, isPending, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/95 backdrop-blur-md supports-backdrop-filter:bg-background/85">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand Logo & Name */}
        <BrandLogo priority />

        {/* Center: Primary Navigation Links */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {MAIN_NAV_ITEMS.map((item) => (
            <React.Suspense
              key={item.href}
              fallback={
                <Link
                  href={item.href}
                  className="relative rounded-lg px-3.5 py-2 text-[14.5px] font-medium text-foreground/80 transition-colors outline-none hover:bg-accent/60 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {item.label}
                </Link>
              }
            >
              <DesktopNavLink item={item} />
            </React.Suspense>
          ))}
        </nav>

        {/* Right: Search, Theme Toggle & Conditional Auth Controls */}
        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  nativeButton={false}
                  render={<Link href="/upcoming-events" />}
                  aria-label="Search upcoming events"
                  className="hidden size-9 rounded-full text-foreground/75 hover:bg-accent hover:text-primary sm:inline-flex"
                />
              }
            >
              <Search className="size-[18px]" aria-hidden="true" />
            </TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={8}>
              Explore upcoming events
            </TooltipContent>
          </Tooltip>

          <ThemeToggle />

          {/* Desktop Auth Controls */}
          <div className="hidden items-center gap-2.5 pl-1 lg:flex">
            {isPending ? (
              <div
                className="h-10 w-28 animate-pulse rounded-lg bg-muted"
                aria-hidden="true"
              />
            ) : isAuthenticated && user ? (
              <>
                <DropdownMenu>
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <DropdownMenuTrigger
                          aria-label={`Account menu for ${user.name}`}
                          className="group inline-flex cursor-pointer items-center gap-1.5 rounded-full py-0.5 pr-2 pl-0.5 ring-1 ring-border transition hover:bg-accent/70 hover:ring-primary/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        />
                      }
                    >
                      <Avatar className="size-9 ring-2 ring-primary/20 transition group-hover:ring-primary/50">
                        <AvatarImage src={user.photoURL} alt={user.name} />
                        <AvatarFallback className="bg-primary/15 text-xs font-semibold text-primary">
                          {getInitials(user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <ChevronDown
                        className="size-3.5 text-muted-foreground transition-transform group-data-popup-open:rotate-180"
                        aria-hidden="true"
                      />
                    </TooltipTrigger>
                    <TooltipContent side="bottom" sideOffset={8}>
                      {user.name}
                    </TooltipContent>
                  </Tooltip>

                  <DropdownMenuContent
                    align="end"
                    sideOffset={10}
                    className="w-64 rounded-xl p-1.5 shadow-lg"
                  >
                    <DropdownMenuGroup>
                      <DropdownMenuLabel className="px-2.5 py-2">
                        <p className="font-heading text-sm font-semibold text-foreground">
                          {user.name}
                        </p>
                        <p className="truncate text-xs font-normal text-muted-foreground">
                          {user.email}
                        </p>
                      </DropdownMenuLabel>
                    </DropdownMenuGroup>

                    <DropdownMenuSeparator />

                    <DropdownMenuGroup>
                      {USER_DROPDOWN_ITEMS.map((item) => (
                        <DropdownMenuItem
                          key={item.href}
                          render={<Link href={item.href} />}
                          className="cursor-pointer items-start gap-2.5 rounded-lg px-2.5 py-2"
                        >
                          <span className="mt-0.5 shrink-0">
                            <PrivateMenuIcon icon={item.icon} />
                          </span>
                          <span className="flex flex-col">
                            <span className="text-sm font-medium text-foreground">
                              {item.label}
                            </span>
                            <span className="text-[11.5px] text-muted-foreground">
                              {item.description}
                            </span>
                          </span>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>

                <Button
                  type="button"
                  variant="outline"
                  onClick={logout}
                  className="h-10 cursor-pointer gap-2 rounded-lg border-primary/25 px-4 text-sm font-semibold text-brand-deep hover:border-primary/45 hover:bg-accent hover:text-primary dark:text-emerald-100"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  Logout
                </Button>
              </>
            ) : (
              <Button
                nativeButton={false}
                render={<Link href="/login" />}
                className="h-10 gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-xs transition-all hover:bg-primary/90"
              >
                <span>Login</span>
                <LogIn className="size-4" aria-hidden="true" />
              </Button>
            )}
          </div>

          {/* Mobile Drawer Trigger */}
          <div className="flex items-center lg:hidden">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Open navigation menu"
                    className="size-9 cursor-pointer rounded-lg text-foreground hover:bg-accent"
                  />
                }
              >
                <Menu className="size-5" aria-hidden="true" />
              </SheetTrigger>

              <SheetContent
                side="right"
                className="w-[300px] gap-0 p-0 sm:w-[340px]"
              >
                <SheetHeader className="border-b border-border/80 px-5 py-4 text-left">
                  <SheetTitle className="sr-only">
                    GoodTogether Navigation
                  </SheetTitle>
                  <SheetDescription className="sr-only">
                    Navigate pages and manage your GoodTogether account.
                  </SheetDescription>
                  <div onClick={() => setMobileOpen(false)}>
                    <BrandLogo />
                  </div>
                </SheetHeader>

                <div className="flex flex-1 flex-col overflow-y-auto px-4 py-5">
                  {isAuthenticated && user && (
                    <div className="mb-4 flex items-center gap-3 rounded-xl border border-border/80 bg-accent/45 p-3">
                      <Avatar className="size-10 ring-2 ring-primary/25">
                        <AvatarImage src={user.photoURL} alt={user.name} />
                        <AvatarFallback className="bg-primary/15 text-xs font-semibold text-primary">
                          {getInitials(user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate font-heading text-sm font-semibold text-foreground">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>
                  )}

                  <nav
                    aria-label="Mobile navigation"
                    className="flex flex-col gap-1"
                  >
                    <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                      Explore
                    </p>
                    {MAIN_NAV_ITEMS.map((item) => (
                      <React.Suspense
                        key={item.href}
                        fallback={
                          <Link
                            href={item.href}
                            className="flex items-center rounded-lg px-3 py-2.5 text-sm font-medium text-foreground/85 transition-colors hover:bg-accent hover:text-primary"
                          >
                            {item.label}
                          </Link>
                        }
                      >
                        <MobileNavLink item={item} />
                      </React.Suspense>
                    ))}
                  </nav>

                  {isAuthenticated && user && (
                    <>
                      <Separator className="my-4" />
                      <div className="flex flex-col gap-1">
                        <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                          My Workspace
                        </p>
                        {USER_DROPDOWN_ITEMS.map((item) => (
                          <SheetClose
                            key={item.href}
                            render={
                              <Link
                                href={item.href}
                                className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground/85 transition-colors hover:bg-accent hover:text-primary"
                              />
                            }
                          >
                            <PrivateMenuIcon icon={item.icon} />
                            <span>{item.label}</span>
                          </SheetClose>
                        ))}
                      </div>
                    </>
                  )}

                  <div className="mt-auto pt-6">
                    <Separator className="mb-4" />
                    {isAuthenticated && user ? (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          logout();
                          setMobileOpen(false);
                        }}
                        className="h-10 w-full cursor-pointer justify-center gap-2 rounded-lg border-primary/25 font-semibold text-brand-deep hover:bg-accent hover:text-primary dark:text-emerald-100"
                      >
                        <LogOut className="size-4" aria-hidden="true" />
                        Logout
                      </Button>
                    ) : (
                      <SheetClose
                        render={
                          <Link
                            href="/login"
                            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
                          />
                        }
                      >
                        <span>Login</span>
                        <LogIn className="size-4" aria-hidden="true" />
                      </SheetClose>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
