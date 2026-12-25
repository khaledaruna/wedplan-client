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

export default function AuthCallbackPage() {
  const router = useRouter();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    async function completeSignIn() {
      try {
        const result = await authClient.getSession();

        if (result.error || !result.data) {
          toast.error("Google sign-in could not be completed.");
          router.replace("/login");
          return;
        }

        const role = result.data.user.role;

        if (
          role !== "customer" &&
          role !== "vendor" &&
          role !== "admin"
        ) {
          await authClient.signOut();
          toast.error("Your account has an invalid role.");
          router.replace("/login");
          return;
        }

        toast.success("Welcome to WedPlan!");

        router.replace(getDashboardPath(role));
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