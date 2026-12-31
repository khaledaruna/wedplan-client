import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/auth-guard";

export const metadata: Metadata = {
  title: "Payment Cancelled",
  description: "Your WedPlan Premium checkout was cancelled.",
};

export default async function PaymentCancelPage() {
  await requireRole("vendor");

  return (
    <main className="flex flex-1 items-center justify-center bg-background px-5 py-20 text-foreground">
      <section className="w-full max-w-xl rounded-3xl border border-border bg-card p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-amber-100 text-4xl text-amber-700">
          !
        </div>

        <p className="mt-7 text-xs font-semibold tracking-[0.2em] text-primary uppercase">
          WedPlan Premium
        </p>

        <h1 className="mt-3 font-[family-name:var(--font-cormorant)] text-4xl font-semibold text-primary sm:text-5xl">
          Payment Cancelled
        </h1>

        <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-muted-foreground">
          Your Stripe checkout was cancelled. No new Premium subscription
          was activated through this checkout. You can return to your
          dashboard whenever you are ready to try again.
        </p>

        <div className="mt-8 rounded-xl bg-secondary p-5 text-left">
          <p className="font-semibold text-foreground">
            You are still welcome at WedPlan.
          </p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            You can continue using your current plan and upgrade to Premium
            later whenever you are ready.
          </p>
        </div>

        <Link
          href="/vendor/dashboard#subscription"
          className="mt-8 inline-flex w-full items-center justify-center rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 sm:w-auto"
        >
          Return to Vendor Dashboard
        </Link>
      </section>
    </main>
  );
}
