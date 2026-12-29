"use client";

import Link from "next/link";
import type { ReactNode } from "react";

type DashboardRole = "customer" | "vendor" | "admin";

interface DashboardShellProps {
  role: DashboardRole;
  children: ReactNode;
}

const navigation: Record<
  DashboardRole,
  { label: string; href: string; external?: boolean }[]
> = {
  customer: [
    { label: "Overview", href: "#overview" },
    { label: "My Bookings", href: "#bookings" },
    { label: "Profile Settings", href: "/profile", external: true },
  ],
  vendor: [
    { label: "Overview", href: "#overview" },
    { label: "My Services", href: "#services" },
    { label: "Bookings", href: "#bookings" },
    { label: "Premium Subscription", href: "#subscription" },
    { label: "Profile Settings", href: "/profile", external: true },
  ],
  admin: [
    { label: "Overview", href: "#overview" },
    { label: "Manage Services", href: "#services" },
    { label: "Manage Users", href: "#users" },
    { label: "Transactions", href: "#transactions" },
  ],
};

const roleTitles: Record<DashboardRole, string> = {
  customer: "Customer Panel",
  vendor: "Vendor Panel",
  admin: "Admin Panel",
};

export default function DashboardShell({
  role,
  children,
}: DashboardShellProps) {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <aside className="w-full shrink-0 border-b border-[#E8DFD3] bg-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="px-4 py-5 sm:px-6 lg:px-5 lg:py-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C5A477]">
            WedPlan
          </p>

          <h2 className="mt-2 font-serif text-2xl font-semibold text-[#713D4B]">
            {roleTitles[role]}
          </h2>

          <nav
            aria-label="Dashboard navigation"
            className="mt-5 flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0"
          >
            {navigation[role].map((item) => {
              const className =
                "shrink-0 rounded-lg px-4 py-3 text-sm font-medium text-gray-600 transition hover:bg-[#FAF8F4] hover:text-[#713D4B] lg:w-full";

              return item.external ? (
                <Link
                  key={item.href}
                  href={item.href}
                  className={className}
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.href}
                  href={item.href}
                  className={className}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>
      </aside>

      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}