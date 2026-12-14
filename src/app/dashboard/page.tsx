import Link from "next/link";
import {
  CalendarDays,
  Heart,
  Search,
  UserRound,
} from "lucide-react";

const dashboardLinks = [
  {
    title: "Explore Services",
    description: "Discover wedding venues, photography, catering and more.",
    href: "/services",
    icon: Search,
  },
  {
    title: "My Bookings",
    description: "View and manage your wedding service booking requests.",
    href: "/dashboard/bookings",
    icon: CalendarDays,
  },
  {
    title: "Saved Services",
    description: "Keep your favorite wedding services in one place.",
    href: "/dashboard/saved",
    icon: Heart,
  },
  {
    title: "My Profile",
    description: "Manage your personal information and account details.",
    href: "/dashboard/profile",
    icon: UserRound,
  },
];

export default function CustomerDashboardPage() {
  return (
    <main className="min-h-screen bg-background px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10">
          <p className="mb-3 text-sm font-medium uppercase tracking-[0.2em] text-primary">
            Customer Dashboard
          </p>

          <h1 className="font-heading text-4xl tracking-tight sm:text-5xl">
            Welcome to your wedding journey
          </h1>

          <p className="mt-4 max-w-2xl text-muted-foreground">
            Discover trusted wedding professionals and keep your
            planning activities organized in one place.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {dashboardLinks.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.title}
                href={item.href}
                className="group rounded-sm border border-border bg-card p-6 transition-colors hover:border-primary/60"
              >
                <div className="mb-5 flex size-11 items-center justify-center rounded-sm bg-primary/10 text-primary">
                  <Icon size={21} aria-hidden="true" />
                </div>

                <h2 className="font-heading text-2xl">
                  {item.title}
                </h2>

                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {item.description}
                </p>

                <span className="mt-5 inline-block text-sm font-medium text-primary">
                  Explore →
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </main>
  );
}