"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

type UserRole = "customer" | "vendor" | "admin";

function getDashboardPath(role: UserRole) {
  switch (role) {
    case "customer":
      return "/dashboard";
    case "vendor":
      return "/vendor/dashboard";
    case "admin":
      return "/admin/dashboard";
  }
}

function getReturnPath(role: UserRole): string {
  const current = new URL(window.location.href);
  const next = current.searchParams.get("next");

  if (!next?.startsWith("/") || next.startsWith("//")) {
    return getDashboardPath(role);
  }

  try {
    const target = new URL(next, current.origin);

    if (target.origin !== current.origin) {
      return getDashboardPath(role);
    }

    const pathname = target.pathname;

    if (
      role !== "customer" &&
      (pathname === "/dashboard" || pathname.startsWith("/dashboard/"))
    ) {
      return getDashboardPath(role);
    }

    if (
      role !== "vendor" &&
      (pathname === "/vendor/dashboard" ||
        pathname.startsWith("/vendor/dashboard/"))
    ) {
      return getDashboardPath(role);
    }

    if (
      role !== "admin" &&
      (pathname === "/admin/dashboard" ||
        pathname.startsWith("/admin/dashboard/"))
    ) {
      return getDashboardPath(role);
    }

    return pathname + target.search + target.hash;
  } catch {
    return getDashboardPath(role);
  }
}

function isValidRole(role: unknown): role is UserRole {
  return role === "customer" || role === "vendor" || role === "admin";
}

export default function AuthCallbackPage() {
  const router = useRouter();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    async function completeSignIn() {
      try {
        let result = await authClient.getSession();

        // Brief retry in case the session cookie is still settling after OAuth redirect.
        if ((result.error || !result.data) && typeof window !== "undefined") {
          await new Promise((resolve) => setTimeout(resolve, 350));
          result = await authClient.getSession();
        }

        if (result.error || !result.data) {
          toast.error("Google sign-in could not be completed.");
          router.replace("/login");
          return;
        }

        const role = result.data.user.role;

        if (!isValidRole(role)) {
          await authClient.signOut();
          toast.error(
            "Your account has no assigned role. Please contact support."
          );
          router.replace("/login");
          return;
        }

        toast.success("Welcome to WedPlan!");

        router.replace(getReturnPath(role));
        router.refresh();
      } catch {
        toast.error("Unable to complete Google sign-in.");
        router.replace("/login");
      }
    }

    void completeSignIn();
  }, [router]);

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-background px-6">
      <div className="text-center">
        <div
          className="mx-auto size-10 animate-spin rounded-full border-4 border-border border-t-primary"
          aria-label="Loading"
        />
        <h1 className="mt-5 font-heading text-2xl text-foreground">
          Completing your sign-in
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Please wait while we prepare your WedPlan dashboard.
        </p>
      </div>
    </main>
  );
}