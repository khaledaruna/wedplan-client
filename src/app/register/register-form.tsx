"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import {
  registerSchema,
  type RegisterFormValues,
} from "@/lib/validations/auth";

const focusStyle =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

const inputStyle = `block min-h-12 w-full rounded-sm border border-input bg-background px-3.5 text-base text-foreground transition-colors duration-200 hover:border-foreground/40 ${focusStyle}`;

export default function RegisterPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const [googlePending, setGooglePending] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "customer",
    },
  });

  async function handleGoogleSignUp() {
    if (isSubmitting || googlePending) return;

    setServerError("");
    setGooglePending(true);

    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/auth/callback",
        newUserCallbackURL: "/auth/callback",
        errorCallbackURL: "/register?error=google",
      });

      if (result.error) {
        setServerError(
          result.error.message || "Google sign-up failed. Please try again."
        );
        setGooglePending(false);
      }
    } catch {
      setServerError("Unable to connect to Google. Please try again.");
      setGooglePending(false);
    }
  }

  async function handleRegister(values: RegisterFormValues) {
    if (isSubmitting || googlePending) return;

    setServerError("");

    try {
      const result = await authClient.signUp.email({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        role: values.role,
      });

      if (result.error) {
        setServerError(
          result.error.message || "Registration failed. Please try again."
        );
        return;
      }

      toast.success("Your WedPlan account has been created!");

      router.replace("/login?registered=true");
      router.refresh();
    } catch {
      setServerError("Unable to connect to WedPlan. Please try again.");
    }
  }

  return (
    <form
      onSubmit={handleSubmit(handleRegister)}
      aria-busy={isSubmitting || googlePending}
      className="mx-auto grid w-full gap-5 p-4 md:w-[60%]"
      noValidate
    >
      <div>
        <h2 className="font-heading text-3xl tracking-tight">
          Create your account
        </h2>

        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Join WedPlan and start planning something unforgettable.
        </p>
      </div>

      {/* Full name */}
      <div>
        <label htmlFor="register-name" className="mb-2 block text-sm font-medium">
          Full name
        </label>

        <input
          id="register-name"
          type="text"
          autoComplete="name"
          placeholder="Your full name"
          className={inputStyle}
          aria-invalid={!!errors.name}
          {...register("name")}
        />

        {errors.name && (
          <p role="alert" className="mt-1.5 text-sm text-destructive">
            {errors.name.message}
          </p>
        )}
      </div>

      {/* Email */}
      <div>
        <label htmlFor="register-email" className="mb-2 block text-sm font-medium">
          Email address
        </label>

        <input
          id="register-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          className={inputStyle}
          aria-invalid={!!errors.email}
          {...register("email")}
        />

        {errors.email && (
          <p role="alert" className="mt-1.5 text-sm text-destructive">
            {errors.email.message}
          </p>
        )}
      </div>

      {/* Account type */}
      <div>
        <label htmlFor="register-role" className="mb-2 block text-sm font-medium">
          I want to join as
        </label>

        <select
          id="register-role"
          className={inputStyle}
          aria-invalid={!!errors.role}
          {...register("role")}
        >
          <option value="customer">Customer — Plan my wedding</option>
          <option value="vendor">Vendor — Offer wedding services</option>
        </select>

        {errors.role && (
          <p role="alert" className="mt-1.5 text-sm text-destructive">
            {errors.role.message}
          </p>
        )}
      </div>

      {/* Password */}
      <div>
        <label htmlFor="register-password" className="mb-2 block text-sm font-medium">
          Password
        </label>

        <div className="relative">
          <input
            id="register-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Create a password"
            className={`${inputStyle} pr-14`}
            aria-invalid={!!errors.password}
            {...register("password")}
          />

          <button
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-controls="register-password"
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

        {errors.password && (
          <p role="alert" className="mt-1.5 text-sm text-destructive">
            {errors.password.message}
          </p>
        )}

        <p className="mt-1.5 text-xs text-muted-foreground">
          At least 6 characters, including uppercase and lowercase letters.
        </p>
      </div>

      {/* Confirm password */}
      <div>
        <label
          htmlFor="register-confirm-password"
          className="mb-2 block text-sm font-medium"
        >
          Confirm password
        </label>

        <div className="relative">
          <input
            id="register-confirm-password"
            type={showConfirmPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Enter your password again"
            className={`${inputStyle} pr-14`}
            aria-invalid={!!errors.confirmPassword}
            {...register("confirmPassword")}
          />

          <button
            type="button"
            aria-label={
              showConfirmPassword ? "Hide password" : "Show password"
            }
            aria-controls="register-confirm-password"
            onClick={() =>
              setShowConfirmPassword((visible) => !visible)
            }
            className={`absolute inset-y-0 right-1 my-auto grid size-11 place-items-center rounded-sm text-muted-foreground transition-colors hover:text-foreground ${focusStyle}`}
          >
            {showConfirmPassword ? (
              <EyeOff size={18} aria-hidden="true" />
            ) : (
              <Eye size={18} aria-hidden="true" />
            )}
          </button>
        </div>

        {errors.confirmPassword && (
          <p role="alert" className="mt-1.5 text-sm text-destructive">
            {errors.confirmPassword.message}
          </p>
        )}
      </div>

      {/* Server error */}
      {serverError && (
        <p role="alert" className="text-sm text-destructive">
          {serverError}
        </p>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={isSubmitting || googlePending}
        className={`group inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-sm bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors duration-200 enabled:hover:bg-primary/85 disabled:opacity-60 ${focusStyle}`}
      >
        {isSubmitting ? "Creating account…" : "Create account"}

        <ArrowUpRight
          size={17}
          aria-hidden="true"
          className="motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
        />
      </button>

      {/* Google sign-up */}
      <div className="relative flex items-center">
        <div className="flex-1 border-t border-border" />
        <span className="px-4 text-xs text-muted-foreground">
          OR CONTINUE WITH
        </span>
        <div className="flex-1 border-t border-border" />
      </div>

      <button
        type="button"
        onClick={handleGoogleSignUp}
        disabled={isSubmitting || googlePending}
        className={`inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-sm border border-input bg-card px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60 ${focusStyle}`}
      >
        <span className="text-lg font-bold" aria-hidden="true">
          G
        </span>

        {googlePending ? "Connecting to Google..." : "Continue with Google"}
      </button>

      {/* Login link */}
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
        >
          Log in
        </Link>
      </p>
    </form>
  );
}