
import Link from "next/link";

export default function VendorDashboardPage() {
  const sections = [
    "My Services",
    "Booking Requests",
    "Subscription",
  ];

  return (
    <main className="min-h-screen bg-[#FAF8F4] px-6 py-16">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-[#C5A477]">
          WedPlan Vendor Portal
        </p>

        <h1 className="mt-3 font-serif text-4xl text-[#713D4B]">
          Vendor Dashboard
        </h1>

        <p className="mt-4 text-gray-600">
          Manage your wedding services and customer booking requests.
        </p>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((item) => (
            <div
              key={item}
              className="rounded-xl border border-[#E8DFD3] bg-white p-6 shadow-sm"
            >
              <h2 className="font-semibold text-[#713D4B]">
                {item}
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Dashboard section coming soon.
              </p>
            </div>
          ))}
        </div>

        <Link
          href="/"
          className="mt-10 inline-block text-sm text-[#713D4B] underline"
        >
          Back to Home
        </Link>
      </div>
    </main>
  );
}
