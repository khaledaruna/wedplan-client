import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/auth-guard";

export const metadata: Metadata = {
  title: "Payment Successful",
  description: "Your WedPlan Premium checkout was completed.",
};

export default async function PaymentSuccessPage() {
  await requireRole("vendor");

  return (
    <main className="flex flex-1 items-center justify-center bg-background px-5 py-20 text-foreground">
      <section className="w-full max-w-xl rounded-3xl border border-border bg-card p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-green-100 text-4xl text-green-700">
          ✓
        </div>

        <p className="mt-7 text-xs font-semibold tracking-[0.2em] text-primary uppercase">
          WedPlan Premium
        </p>

        <h1 className="mt-3 font-[family-name:var(--font-cormorant)] text-4xl font-semibold text-primary sm:text-5xl">
          Payment Successful!
        </h1>

        <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-muted-foreground">
          Stripe has returned you to WedPlan after checkout. Your Premium
          subscription will be reflected in your dashboard once payment
          processing and subscription confirmation are complete.
        </p>

        <div className="mt-8 rounded-xl bg-secondary p-5 text-left">
          <p className="font-semibold text-foreground">
            What happens next?
          </p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Visit your vendor dashboard to check your subscription status.
            If it still shows Free, allow a little time for Stripe webhook
            processing and refresh the dashboard.
          </p>
        </div>

        <Link
          href="/vendor/dashboard#subscription"
          className="mt-8 inline-flex w-full items-center justify-center rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 sm:w-auto"
        >
          Go to Vendor Dashboard
        </Link>
      </section>
    </main>
  );
}
