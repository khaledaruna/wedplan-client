import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "The page you are looking for could not be found on WedPlan.",
};

export default function NotFoundPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-background px-5 py-20 text-foreground">
      <section className="w-full max-w-xl text-center">
        <p className="font-[family-name:var(--font-cormorant)] text-8xl font-semibold leading-none text-primary sm:text-9xl">
          404
        </p>

        <div className="mx-auto mt-6 h-px w-20 bg-[#C5A477]" />

        <p className="mt-7 text-xs font-semibold tracking-[0.2em] text-primary uppercase">
          Lost in the celebration?
        </p>

        <h1 className="mt-3 font-[family-name:var(--font-cormorant)] text-4xl font-semibold sm:text-5xl">
          This Page Couldn’t Be Found
        </h1>

        <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-muted-foreground">
          The page you are looking for may have been moved, removed, or
          the address may be incorrect. Let’s get you back to planning
          something beautiful.
        </p>

        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            Back to Home
          </Link>

          <Link
            href="/services"
            className="inline-flex items-center justify-center rounded-full border border-primary px-7 py-3.5 text-sm font-semibold text-primary transition hover:bg-primary hover:text-primary-foreground"
          >
            Browse Services
          </Link>
        </div>
      </section>
    </main>
  );
}
