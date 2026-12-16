"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type ServiceStatus = "pending" | "approved" | "rejected";

type BookingStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "cancelled";

interface VendorService {
  _id: string;
  serviceName: string;
  category: string;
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

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const API_BASE = API_URL.endsWith("/api")
  ? API_URL
  : `${API_URL}/api`;

async function fetchVendorDashboardData(): Promise<{
  services: VendorService[];
  bookings: VendorBooking[];
}> {
  const tokenResponse = await fetch("/api/auth/token");

  if (!tokenResponse.ok) {
    throw new Error("Unable to retrieve your authentication token.");
  }

  const tokenData = await tokenResponse.json();

  if (!tokenData.token) {
    throw new Error("Authentication token is missing. Please sign in again.");
  }

  const headers = {
    Authorization: `Bearer ${tokenData.token}`,
  };

  const [servicesResponse, bookingsResponse] = await Promise.all([
    fetch(`${API_BASE}/services/my-services`, { headers }),
    fetch(`${API_BASE}/bookings/vendor`, { headers }),
  ]);

  if (!servicesResponse.ok || !bookingsResponse.ok) {
    throw new Error("Unable to load vendor dashboard data.");
  }

  const servicesResult: ApiResponse<VendorService[]> =
    await servicesResponse.json();

  const bookingsResult: ApiResponse<VendorBooking[]> =
    await bookingsResponse.json();

  return {
    services: servicesResult.data || [],
    bookings: bookingsResult.data || [],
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const refreshDashboard = useCallback(async () => {
    try {
      setError("");
      const data = await fetchVendorDashboardData();
      setServices(data.services);
      setBookings(data.bookings);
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

  const updateBooking = async (
    bookingId: string,
    action: "accept" | "reject",
  ) => {
    try {
      setActionLoading(bookingId);
      setError("");

      const tokenResponse = await fetch("/api/auth/token");

      if (!tokenResponse.ok) {
        throw new Error("Unable to retrieve your authentication token.");
      }

      const tokenData = await tokenResponse.json();

      const response = await fetch(
        `${API_BASE}/bookings/${bookingId}/${action}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${tokenData.token}`,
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
        err instanceof Error
          ? err.message
          : "Failed to update booking.",
      );
    } finally {
      setActionLoading("");
    }
  };

  const activeServices = services.filter(
  (service) =>
    service.isActive && service.status === "approved",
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

  // Premium subscription will be connected to verified
  // subscription data in the payment integration step.
  const subscription = "Free";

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

          <Link
            href="/"
            className="text-sm font-medium text-[#713D4B] underline"
          >
            Back to Home
          </Link>
        </div>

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

        <section className="mt-10">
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
              value={services.filter(
                (service) => service.status === "rejected",
              ).length}
              description="Services requiring attention"
            />
          </div>
        </section>

        <section className="mt-10 rounded-xl border border-[#E8DFD3] bg-white p-6 shadow-sm">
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
              {subscription} Plan
            </span>
          </div>

          <p className="mt-5 text-sm text-gray-600">
            Free plan: You can publish up to 3 active services.
            Upgrade to Premium for unlimited services and promotional benefits.
          </p>
        </section>

        <section className="mt-12">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-serif text-2xl text-[#713D4B]">
              My Services
            </h2>

            <span className="text-sm text-gray-500">
              {services.length} services
            </span>
          </div>

          {services.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D8C8B8] bg-white p-10 text-center">
              <h3 className="font-serif text-xl text-[#713D4B]">
                No services yet
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Your services will appear here after you create them.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {services.map((service) => (
                <article
                  key={service._id}
                  className="rounded-xl border border-[#E8DFD3] bg-white p-6 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-serif text-xl text-[#713D4B]">
                        {service.serviceName}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        {service.category} · {service.location}
                      </p>
                    </div>

                    <StatusBadge status={service.status} />
                  </div>

                  <p className="mt-4 font-semibold text-[#713D4B]">
                    ৳{service.price.toLocaleString("en-BD")}
                  </p>

                  <p className="mt-2 text-xs text-gray-500">
                    {service.isActive ? "Active" : "Inactive"}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="mt-12">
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
                      <strong>Event location:</strong>{" "}
                      {booking.eventLocation}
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