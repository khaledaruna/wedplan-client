"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";

type UserRole = "customer" | "vendor" | "admin";

const focusStyle =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

const inputStyle = `block min-h-12 w-full rounded-sm border border-input bg-background px-3.5 text-base text-foreground transition-colors duration-200 hover:border-foreground/40 ${focusStyle}`;

function getDashboardPath(role: UserRole): string {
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

    // Prevent users from entering another role's protected area.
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

export default function LoginForm() {
  const router = useRouter();

  const [resetMode, setResetMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [googlePending, setGooglePending] = useState(false);

  function switchMode(reset: boolean) {
    setResetMode(reset);
    setShowPassword(false);
    setError("");
    setNotice("");
  }

  async function handleGoogleSignIn() {
    if (pending || googlePending) return;

    setError("");
    setGooglePending(true);

    try {
      const current = new URL(window.location.href);
      const next = current.searchParams.get("next");

      const safeNext =
        next?.startsWith("/") && !next.startsWith("//")
          ? next
          : "";

      const callbackURL = safeNext
        ? `/auth/callback?next=${encodeURIComponent(safeNext)}`
        : "/auth/callback";

      const errorCallbackURL = safeNext
        ? `/login?error=google&next=${encodeURIComponent(safeNext)}`
        : "/login?error=google";

      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL,
        newUserCallbackURL: callbackURL,
        errorCallbackURL,
      });

      if (result.error) {
        setError(
          result.error.message || "Google sign-in failed. Please try again."
        );
        setGooglePending(false);
      }
    } catch {
      setError("Unable to connect to Google. Please try again.");
      setGooglePending(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (pending || googlePending) return;

    const form = new FormData(event.currentTarget);

    setError("");
    setNotice("");
    setPending(true);

    try {
      if (resetMode) {
        const result = await authClient.requestPasswordReset({
          email: email.trim(),
          redirectTo: `${window.location.origin}/reset-password`,
        });

        if (result.error) {
          setError("Could not request a reset link. Please try again.");
          return;
        }

        const message = "Check your inbox for a reset link.";

        setNotice(message);
        toast.success(message);
        return;
      }

      // Step 1: Authenticate the user.
      const result = await authClient.signIn.email({
        email: email.trim(),
        password: String(form.get("password") ?? ""),
      });

      if (result.error) {
        setError(
          result.error.message || "Could not log in. Please try again."
        );
        return;
      }

      // Step 2: Retrieve the authenticated session.
      const sessionResult = await authClient.getSession();

      if (sessionResult.error || !sessionResult.data) {
        await authClient.signOut();

        setError("Could not retrieve your account information. Please log in again.");
        return;
      }

      // Step 3: Read and validate the user's role.
      const role = sessionResult.data.user.role;

      if (
        role !== "customer" &&
        role !== "vendor" &&
        role !== "admin"
      ) {
        await authClient.signOut();

        setError("Your account has an invalid role. Please contact support.");
        return;
      }

      // Step 4: Redirect according to the user's role.
      toast.success("Welcome back!");

      router.replace(getReturnPath(role));
      router.refresh();
    } catch {
      setError("Could not reach WedPlan. Please try again.");
    } finally {
      setPending(false);
    }
  }

  let buttonLabel = pending ? "Logging in…" : "Log in";

  if (resetMode) {
    buttonLabel = pending ? "Requesting link…" : "Send reset link";
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-busy={pending || googlePending}
      className="mx-auto grid w-full gap-5 p-4 md:w-[60%]"
    >
      {resetMode && (
        <div>
          <h2 className="font-heading text-3xl tracking-tight">
            Reset your password
          </h2>

          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Enter the email address you use for WedPlan.
          </p>
        </div>
      )}

      <div>
        <label
          htmlFor="login-email"
          className="mb-2 block text-sm font-medium"
        >
          Email address
        </label>

        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          className={inputStyle}
        />
      </div>

      {!resetMode && (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-x-3">
            <label
              htmlFor="login-password"
              className="text-sm font-medium"
            >
              Password
            </label>

            <button
              type="button"
              disabled={pending || googlePending}
              onClick={() => switchMode(true)}
              className={`inline-flex min-h-11 items-center rounded-sm text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground ${focusStyle}`}
            >
              Forgot password?
            </button>
          </div>

          <div className="relative">
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              className={`${inputStyle} pr-14`}
            />

            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-controls="login-password"
              onClick={() => setShowPassword((visible) => !visible)}
              className={`absolute inset-y-0 right-1 my-auto grid size-11 place-items-center rounded-sm text-muted-foreground transition-colors hover:text-foreground ${focusStyle}`}
            >
              {showPassword ? (
                <EyeOff size={18} aria-hidden="true" />
              ) : (
                <Eye size={18} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {notice && (
        <p role="status" className="text-sm text-foreground">
          {notice}
        </p>
      )}

      <button
        type="submit"
        disabled={pending || googlePending}
        className={`group inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-sm bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors duration-200 enabled:hover:bg-primary/85 disabled:opacity-60 ${focusStyle}`}
      >
        {buttonLabel}

        <ArrowUpRight
          size={17}
          aria-hidden="true"
          className="motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
        />
      </button>

      {resetMode && (
        <button
          type="button"
          disabled={pending || googlePending}
          onClick={() => switchMode(false)}
          className={`inline-flex min-h-11 w-fit items-center gap-2 rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground ${focusStyle}`}
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Back to login
        </button>
      )}

      {!resetMode && (
        <>
          <div className="relative flex items-center">
            <div className="flex-1 border-t border-border" />
            <span className="px-4 text-xs text-muted-foreground">
              OR CONTINUE WITH
            </span>
            <div className="flex-1 border-t border-border" />
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={pending || googlePending}
            className={`inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-sm border border-input bg-card px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60 ${focusStyle}`}
          >
            <span className="text-lg font-bold" aria-hidden="true">
              G
            </span>

            {googlePending ? "Connecting to Google..." : "Continue with Google"}
          </button>
        </>
      )}
    </form>
  );
}