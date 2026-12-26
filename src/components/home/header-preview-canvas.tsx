"use client";

import { LogIn, LogOut, Sparkles } from "lucide-react";
import {
  DEMO_COMMUNITY_USER,
  useAuth,
} from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

export function HeaderPreviewCanvas() {
  const { isAuthenticated, user, setSessionUser, logout } = useAuth();

  const handleDemoLogin = () => {
    setSessionUser(DEMO_COMMUNITY_USER);
    toast.add({
      title: "Previewing signed-in header",
      description: `Hover the profile picture to see "${DEMO_COMMUNITY_USER.name}" or click to open the menu.`,
      type: "success",
    });
  };

  return (
    <section className="mx-auto flex max-w-4xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6 lg:px-8">
      <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-accent/70 px-3.5 py-1.5 text-xs font-semibold text-primary">
        <Sparkles className="size-3.5" aria-hidden="true" />
        <span>Header Design Ready</span>
      </div>

      <h1 className="mt-5 font-heading text-3xl font-extrabold tracking-tight text-brand-deep sm:text-4xl dark:text-emerald-50">
        Good<span className="text-primary">Together</span> Navigation Preview
      </h1>

      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
        The Top Header and Main Header above are styled from your reference
        layout using your GoodTogether brand logo and project-plan menu items.
        Toggle the preview auth state below to test both guest and signed-in
        navbar views.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        {isAuthenticated && user ? (
          <Button
            type="button"
            variant="outline"
            onClick={logout}
            className="h-10 cursor-pointer gap-2 rounded-lg border-primary/30 px-5 text-sm font-semibold"
          >
            <LogOut className="size-4" aria-hidden="true" />
            Switch to Logged-Out Navbar
          </Button>
        ) : (
          <Button
            type="button"
            onClick={handleDemoLogin}
            className="h-10 cursor-pointer gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <LogIn className="size-4" aria-hidden="true" />
            Preview Logged-In Navbar (Avatar + Dropdown)
          </Button>
        )}
      </div>
    </section>
  );
}
