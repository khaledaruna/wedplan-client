"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type BookingStatus = "pending" | "accepted" | "rejected" | "cancelled";

interface CustomerBooking {
  _id: string;
  eventDate: string;
  eventLocation: string;
  message: string;
  status: BookingStatus;
  createdAt: string;
  service?: {
    serviceName?: string;
    category?: string;
    price?: number;
    location?: string;
    images?: string[];
  } | null;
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

async function fetchCustomerBookings(): Promise<CustomerBooking[]> {
  const tokenResponse = await fetch("/api/auth/token");

  if (!tokenResponse.ok) {
    throw new Error("Unable to retrieve your authentication token.");
  }

  const tokenData = await tokenResponse.json();

  if (!tokenData.token) {
    throw new Error("Your session may have expired. Please sign in again.");
  }

  const response = await fetch(`${API_BASE}/bookings/my-bookings`, {
    headers: {
      Authorization: `Bearer ${tokenData.token}`,
    },
  });

  const result: ApiResponse<CustomerBooking[]> = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to retrieve your bookings.");
  }

  return result.data || [];
}

function StatusBadge({ status }: { status: BookingStatus }) {
  const styles: Record<BookingStatus, string> = {
    pending: "bg-amber-100 text-amber-800",
    accepted: "bg-green-100 text-green-800",
    rejected: "bg-red-100 text-red-800",
    cancelled: "bg-gray-100 text-gray-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
        styles[status]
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
  value: number;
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

export default function CustomerDashboardPage() {
  const [bookings, setBookings] = useState<CustomerBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const refreshBookings = useCallback(async () => {
    try {
      setError("");
      const data = await fetchCustomerBookings();
      setBookings(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading your bookings.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    async function initBookings() {
      try {
        const data = await fetchCustomerBookings();
        if (ignore) return;
        setError("");
        setBookings(data);
      } catch (err) {
        if (ignore) return;
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading your bookings.",
        );
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void initBookings();

    return () => {
      ignore = true;
    };
  }, []);

  const cancelBooking = async (bookingId: string) => {
    try {
      setActionLoading(bookingId);
      setError("");

      const tokenResponse = await fetch("/api/auth/token");

      if (!tokenResponse.ok) {
        throw new Error("Unable to retrieve your authentication token.");
      }

      const tokenData = await tokenResponse.json();

      const response = await fetch(
        `${API_BASE}/bookings/${bookingId}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${tokenData.token}`,
          },
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to cancel this booking.");
      }

      await refreshBookings();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to cancel your booking.",
      );
    } finally {
      setActionLoading("");
    }
  };

  const totalBookings = bookings.length;
  const pendingBookings = bookings.filter(
    (booking) => booking.status === "pending",
  ).length;
  const acceptedBookings = bookings.filter(
    (booking) => booking.status === "accepted",
  ).length;
  const rejectedBookings = bookings.filter(
    (booking) => booking.status === "rejected",
  ).length;

  if (loading) {
    return (
      <main className="min-h-screen bg-[#FAF8F4] px-6 py-20">
        <div className="mx-auto max-w-6xl text-center text-[#713D4B]">
          Loading your dashboard...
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
              WedPlan Customer Portal
            </p>

            <h1 className="mt-3 font-serif text-4xl text-[#713D4B]">
              My Dashboard
            </h1>

            <p className="mt-3 text-gray-600">
              Keep track of your wedding service requests and bookings.
            </p>
          </div>


        <div className="flex flex-wrap gap-3">
          <Link
            href="/profile"
            className="rounded-lg border border-[#713D4B] px-5 py-3 text-sm font-medium text-[#713D4B] transition hover:bg-[#F3EDE5]"
          >
            My Profile
          </Link>

          <Link
            href="/services"
            className="rounded-lg bg-[#713D4B] px-5 py-3 text-sm font-medium text-white hover:bg-[#592F3B]"
          >
            Explore Services
          </Link>

          <Link
            href="/"
            className="self-center text-sm text-[#713D4B] underline"
          >
            Back to Home
          </Link>
        </div>

        </div>

        {error && (
          <div
            role="alert"
            className="mt-8 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}

            <button
              onClick={() => void refreshBookings()}
              className="ml-3 font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        <section id="overview" className="mt-10">
          <h2 className="mb-5 font-serif text-2xl text-[#713D4B]">
            Booking Overview
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total Requests"
              value={totalBookings}
              description="All your booking requests"
            />

            <StatCard
              label="Pending"
              value={pendingBookings}
              description="Waiting for vendor response"
            />

            <StatCard
              label="Accepted"
              value={acceptedBookings}
              description="Confirmed by vendors"
            />

            <StatCard
              label="Rejected"
              value={rejectedBookings}
              description="Requests declined by vendors"
            />
          </div>
        </section>

        <section id="bookings" className="mt-12">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h2 className="font-serif text-2xl text-[#713D4B]">
              My Bookings
            </h2>

            <span className="text-sm text-gray-500">
              {totalBookings} booking requests
            </span>
          </div>

          {bookings.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D8C8B8] bg-white p-10 text-center">
              <h3 className="font-serif text-xl text-[#713D4B]">
                No bookings yet
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Explore our wedding services and submit your first booking request.
              </p>

              <Link
                href="/services"
                className="mt-5 inline-block rounded-lg bg-[#713D4B] px-5 py-3 text-sm font-medium text-white hover:bg-[#592F3B]"
              >
                Browse Services
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {bookings.map((booking) => (
                <article
                  key={booking._id}
                  className="rounded-xl border border-[#E8DFD3] bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                      <h3 className="font-serif text-xl text-[#713D4B]">
                        {booking.service?.serviceName || "Wedding Service"}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        {booking.service?.category || "Category unavailable"}
                      </p>
                    </div>

                    <StatusBadge status={booking.status} />
                  </div>

                  <div className="mt-5 grid gap-4 text-sm text-gray-600 sm:grid-cols-2">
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

                    {typeof booking.service?.price === "number" && (
                      <p>
                        <strong>Service price:</strong>{" "}
                        ৳{booking.service.price.toLocaleString("en-BD")}
                      </p>
                    )}
                  </div>

                  {booking.message && (
                    <div className="mt-4 rounded-lg bg-[#FAF8F4] p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Your Message
                      </p>

                      <p className="mt-2 text-sm text-gray-700">
                        {booking.message}
                      </p>
                    </div>
                  )}

                  {booking.status === "pending" && (
                    <div className="mt-5">
                      <button
                        onClick={() => void cancelBooking(booking._id)}
                        disabled={actionLoading === booking._id}
                        className="rounded-lg border border-red-200 px-5 py-2.5 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {actionLoading === booking._id
                          ? "Cancelling..."
                          : "Cancel Booking"}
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