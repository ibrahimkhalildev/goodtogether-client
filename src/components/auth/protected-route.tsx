"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/auth-provider";
import { toast } from "@/components/ui/toast";

interface ProtectedRouteProps {
  children: React.ReactNode;
  fallback: React.ReactNode;
  redirectMessage?: string;
}

/**
 * Reload-safe private route guard.
 * Waits for session hydration (`isPending`) before deciding whether to redirect,
 * ensuring logged-in users are never bounced to /login on a browser reload.
 */
export function ProtectedRoute({
  children,
  fallback,
  redirectMessage = "Please sign in to access this page.",
}: ProtectedRouteProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isPending } = useAuth();
  const hasNotifiedRef = React.useRef(false);

  React.useEffect(() => {
    if (isPending || isAuthenticated) return;

    if (!hasNotifiedRef.current) {
      hasNotifiedRef.current = true;
      toast.add({
        title: "Sign in required",
        description: redirectMessage,
        type: "info",
      });
    }

    const callbackParam = pathname
      ? `?callbackUrl=${encodeURIComponent(pathname)}`
      : "";
    router.replace(`/login${callbackParam}`);
  }, [isPending, isAuthenticated, pathname, redirectMessage, router]);

  if (isPending || !isAuthenticated) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
