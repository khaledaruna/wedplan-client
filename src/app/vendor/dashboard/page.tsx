"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import ServiceManagement from "@/components/vendor/ServiceManagement";

type ServiceStatus = "pending" | "approved" | "rejected";
type BookingStatus = "pending" | "accepted" | "rejected" | "cancelled";
interface VendorService {
  _id: string;
  serviceName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  status: ServiceStatus;
  isActive: boolean;
  images?: string[];
}

interface VendorBooking {
  _id: string;
  customerId: string;
  eventDate: string;
  eventLocation: string;
  message: string;
  status: BookingStatus;
  createdAt: string;
  service?: {
    serviceName?: string;
    price?: number;
  };
}

interface SubscriptionStatus {
  plan?: string;
  status?: string;
  isPremium?: boolean;
  currentPeriodEnd?: string;
  cancelAtPeriodEnd?: boolean;
  price?: number;
  currency?: string;
  [key: string]: unknown;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const API_BASE = API_URL.endsWith("/api") ? API_URL : `${API_URL}/api`;

async function getAuthToken(): Promise<string> {
  const tokenResponse = await fetch("/api/auth/token");

  if (!tokenResponse.ok) {
    throw new Error("Unable to retrieve your authentication token.");
  }

  const tokenData = await tokenResponse.json();

  if (!tokenData.token) {
    throw new Error("Authentication token is missing. Please sign in again.");
  }

  return tokenData.token as string;
}

async function fetchVendorDashboardData(): Promise<{
  services: VendorService[];
  bookings: VendorBooking[];
  subscription: SubscriptionStatus | null;
}> {
  const token = await getAuthToken();

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const [servicesResponse, bookingsResponse, subscriptionResponse] =
    await Promise.all([
      fetch(`${API_BASE}/services/my-services`, { headers }),
      fetch(`${API_BASE}/bookings/vendor`, { headers }),
      fetch(`${API_BASE}/subscriptions/status`, { headers }),
    ]);

  if (!servicesResponse.ok || !bookingsResponse.ok) {
    throw new Error("Unable to load vendor dashboard data.");
  }

  const servicesResult: ApiResponse<VendorService[]> =
    await servicesResponse.json();

  const bookingsResult: ApiResponse<VendorBooking[]> =
    await bookingsResponse.json();

  let subscription: SubscriptionStatus | null = null;
  if (subscriptionResponse.ok) {
    const subscriptionResult = await subscriptionResponse.json();
    subscription =
      (subscriptionResult?.data as SubscriptionStatus) ??
      (subscriptionResult as SubscriptionStatus);
  }

  return {
    services: servicesResult.data || [],
    bookings: bookingsResult.data || [],
    subscription,
  };
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: "bg-amber-100 text-amber-800",
    approved: "bg-green-100 text-green-800",
    accepted: "bg-green-100 text-green-800",
    rejected: "bg-red-100 text-red-800",
    cancelled: "bg-gray-100 text-gray-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
        styles[status] || "bg-gray-100 text-gray-700"
      }`}
    >
      {status}
    </span>
  );
}

function StatCard({
  label,
  value,
  description,
}: {
  label: string;
  value: number | string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-[#E8DFD3] bg-white p-5 shadow-sm">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-2 font-serif text-3xl font-semibold text-[#713D4B]">
        {value}
      </p>
      <p className="mt-2 text-xs text-gray-500">{description}</p>
    </div>
  );
}

export default function VendorDashboardPage() {
  const [services, setServices] = useState<VendorService[]>([]);
  const [bookings, setBookings] = useState<VendorBooking[]>([]);
  const [subscriptionData, setSubscriptionData] =
    useState<SubscriptionStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [actionLoading, setActionLoading] = useState("");
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const refreshDashboard = useCallback(async () => {
    try {
      setError("");
      const data = await fetchVendorDashboardData();
      setServices(data.services);
      setBookings(data.bookings);
      setSubscriptionData(data.subscription);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading your dashboard.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    async function initDashboard() {
      try {
        const data = await fetchVendorDashboardData();
        if (ignore) return;
        setError("");
        setServices(data.services);
        setBookings(data.bookings);
        setSubscriptionData(data.subscription);

        const params = new URLSearchParams(window.location.search);
        const subResult = params.get("subscription");
        if (subResult === "success") {
          setNotice(
            "Payment completed! Your Premium subscription status has been refreshed.",
          );
        } else if (subResult === "cancelled") {
          setNotice("Checkout was cancelled. You are still on the Free plan.");
        }
      } catch (err) {
        if (ignore) return;
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading your dashboard.",
        );
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void initDashboard();

    return () => {
      ignore = true;
    };
  }, []);

  const handleUpgradeToPremium = async () => {
    try {
      setCheckoutLoading(true);
      setError("");
      setNotice("");

      const token = await getAuthToken();

      const response = await fetch(`${API_BASE}/subscriptions/checkout`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to start Stripe checkout session.",
        );
      }

      const checkoutUrl =
        result?.url ||
        result?.data?.url ||
        result?.checkoutUrl ||
        result?.data?.checkoutUrl;

      if (!checkoutUrl) {
        throw new Error("Stripe checkout URL was not returned by the server.");
      }

      window.location.href = checkoutUrl;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to initiate Premium upgrade.",
      );
    } finally {
      setCheckoutLoading(false);
    }
  };

  const updateBooking = async (
    bookingId: string,
    action: "accept" | "reject",
  ) => {
    try {
      setActionLoading(bookingId);
      setError("");

      const token = await getAuthToken();

      const response = await fetch(
        `${API_BASE}/bookings/${bookingId}/${action}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to update booking.");
      }

      await refreshDashboard();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update booking.",
      );
    } finally {
      setActionLoading("");
    }
  };

  const activeServices = services.filter(
    (service) => service.isActive && service.status === "approved",
  ).length;

  const pendingServices = services.filter(
    (service) => service.status === "pending",
  ).length;

  const approvedServices = services.filter(
    (service) => service.status === "approved",
  ).length;

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "pending",
  ).length;

  const acceptedBookings = bookings.filter(
    (booking) => booking.status === "accepted",
  ).length;

  const rejectedBookings = bookings.filter(
    (booking) => booking.status === "rejected",
  ).length;

  const isPremium =
    Boolean(subscriptionData?.isPremium) ||
    subscriptionData?.plan?.toLowerCase() === "premium" ||
    subscriptionData?.status?.toLowerCase() === "active";

  const subscriptionLabel = isPremium ? "Premium" : "Free";

  const premiumFeeLabel =
    process.env.NEXT_PUBLIC_PREMIUM_FEE ||
    (subscriptionData?.price
      ? `${subscriptionData.currency?.toUpperCase() || "USD"} ${subscriptionData.price}`
      : "Configured in Stripe");

  if (loading) {
    return (
      <main className="min-h-screen bg-[#FAF8F4] px-6 py-20">
        <div className="mx-auto max-w-6xl text-center">
          <p className="text-[#713D4B]">Loading your vendor dashboard...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF8F4] px-6 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-[#C5A477]">
              WedPlan Vendor Portal
            </p>

            <h1 className="mt-3 font-serif text-4xl text-[#713D4B]">
              Vendor Dashboard
            </h1>

            <p className="mt-3 text-gray-600">
              Manage your wedding services and customer booking requests.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/profile"
              className="rounded-lg border border-[#713D4B] px-5 py-3 text-sm font-medium text-[#713D4B] transition hover:bg-[#F3EDE5]"
            >
              My Profile
            </Link>

            <Link
              href="/"
              className="text-sm font-medium text-[#713D4B] underline"
            >
              Back to Home
            </Link>
          </div>
        </div>

        {notice && (
          <div className="mt-8 rounded-lg border border-[#E8DFD3] bg-[#F5EBDD] p-4 text-sm text-[#713D4B]">
            {notice}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-8 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
            <button
              onClick={() => void refreshDashboard()}
              className="ml-3 font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        <section id="overview" className="mt-10">
          <h2 className="mb-5 font-serif text-2xl text-[#713D4B]">
            Business Overview
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total Services"
              value={services.length}
              description="All services you have created"
            />

            <StatCard
              label="Active Services"
              value={activeServices}
              description="Services currently marked active"
            />

            <StatCard
              label="Pending Bookings"
              value={pendingBookings}
              description="Requests waiting for your response"
            />

            <StatCard
              label="Accepted Bookings"
              value={acceptedBookings}
              description="Bookings you have accepted"
            />
          </div>
        </section>

        <section className="mt-10">
          <h2 className="mb-5 font-serif text-2xl text-[#713D4B]">
            Service Overview
          </h2>

          <div className="grid gap-5 sm:grid-cols-3">
            <StatCard
              label="Approved Services"
              value={approvedServices}
              description="Approved by WedPlan administration"
            />

            <StatCard
              label="Pending Approval"
              value={pendingServices}
              description="Waiting for admin review"
            />

            <StatCard
              label="Rejected Services"
              value={
                services.filter((service) => service.status === "rejected")
                  .length
              }
              description="Services requiring attention"
            />
          </div>
        </section>

        <section id="subscription"
           className="mt-10 rounded-xl border border-[#E8DFD3] bg-white p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-serif text-2xl text-[#713D4B]">
                Your Subscription
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Your current vendor membership plan.
              </p>
            </div>

            <span className="w-fit rounded-full bg-[#F5EBDD] px-4 py-2 text-sm font-semibold text-[#713D4B]">
              {subscriptionLabel} Plan
            </span>
          </div>

          {isPremium ? (
            <div className="mt-5 text-sm text-gray-600">
              <p>
                You are on the <strong>Premium Plan</strong> with unlimited
                active services and promotional benefits.
              </p>
              {subscriptionData?.currentPeriodEnd && (
                <p className="mt-2 text-xs text-gray-500">
                  Current period ends:{" "}
                  {new Date(
                    subscriptionData.currentPeriodEnd,
                  ).toLocaleDateString()}
                </p>
              )}
            </div>
          ) : (
            <div className="mt-5 flex flex-col gap-4 border-t border-[#E8DFD3] pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm text-gray-600">
                <p>
                  Free plan: You can publish up to 3 active services. Upgrade to
                  Premium for unlimited services and promotional benefits.
                </p>
                <p className="mt-2 font-medium text-[#713D4B]">
                  Premium Fee: {premiumFeeLabel}
                </p>
              </div>

              <button
                type="button"
                onClick={() => void handleUpgradeToPremium()}
                disabled={checkoutLoading}
                className="w-fit shrink-0 rounded-lg bg-[#713D4B] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#592F3B] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {checkoutLoading ? "Redirecting..." : "Upgrade to Premium"}
              </button>
            </div>
          )}
        </section>
        <ServiceManagement services={services} onRefresh={refreshDashboard} />
        <section id="bookings" className="mt-12">
          <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <h2 className="font-serif text-2xl text-[#713D4B]">
              Booking Requests
            </h2>

            <p className="text-sm text-gray-500">
              {pendingBookings} pending · {acceptedBookings} accepted ·{" "}
              {rejectedBookings} rejected
            </p>
          </div>

          {bookings.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D8C8B8] bg-white p-10 text-center">
              <h3 className="font-serif text-xl text-[#713D4B]">
                No booking requests yet
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Customer booking requests for your services will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {bookings.map((booking) => (
                <article
                  key={booking._id}
                  className="rounded-xl border border-[#E8DFD3] bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row">
                    <div>
                      <h3 className="font-serif text-xl text-[#713D4B]">
                        {booking.service?.serviceName || "Wedding Service"}
                      </h3>

                      <p className="mt-2 text-sm text-gray-500">
                        Customer ID: {booking.customerId}
                      </p>
                    </div>
                    <StatusBadge status={booking.status} />
                  </div>
                  <div className="mt-5 grid gap-3 text-sm text-gray-600 sm:grid-cols-2">
                    <p>
                      <strong>Event date:</strong>{" "}
                      {new Date(booking.eventDate).toLocaleDateString()}
                    </p>
                    <p>
                      <strong>Event location:</strong> {booking.eventLocation}
                    </p>

                    <p>
                      <strong>Request date:</strong>{" "}
                      {new Date(booking.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  {booking.message && (
                    <div className="mt-4 rounded-lg bg-[#FAF8F4] p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Customer Message
                      </p>
                      <p className="mt-2 text-sm text-gray-700">
                        {booking.message}
                      </p>
                    </div>
                  )}

                  {booking.status === "pending" && (
                    <div className="mt-5 flex flex-wrap gap-3">
                      <button
                        onClick={() =>
                          void updateBooking(booking._id, "accept")
                        }
                        disabled={actionLoading === booking._id}
                        className="rounded-lg bg-[#713D4B] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#592F3B] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {actionLoading === booking._id
                          ? "Updating..."
                          : "Accept Request"}
                      </button>

                      <button
                        onClick={() =>
                          void updateBooking(booking._id, "reject")
                        }
                        disabled={actionLoading === booking._id}
                        className="rounded-lg border border-red-200 px-5 py-2.5 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Reject Request
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}