"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useSession } from "@/lib/auth-client";

interface ServiceDetail {
  _id: string;
  serviceName: string;
  category: string;
  price: number;
  location: string;
  description?: string;
  createdAt?: string;
  images?: string[];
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

function BookingRequestForm({ serviceId }: { serviceId: string }) {
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const tokenResponse = await fetch("/api/auth/token");
      if (!tokenResponse.ok) {
        throw new Error("Please sign in with a customer account to book.");
      }

      const tokenData = await tokenResponse.json();
      if (!tokenData.token) {
        throw new Error("Authentication token missing. Please sign in again.");
      }

      const response = await fetch(`${API_BASE}/bookings`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${tokenData.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          serviceId,
          eventDate,
          eventLocation,
          message,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Unable to submit booking request.");
      }

      setSuccess(
        "Booking request submitted! Visit My Dashboard to track or cancel it.",
      );
      setEventDate("");
      setEventLocation("");
      setMessage("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while sending your booking.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-4">
      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">
          <p>{success}</p>
          <Link
            href="/dashboard"
            className="mt-2 inline-block font-semibold underline"
          >
            Go to My Dashboard →
          </Link>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Event Date
        </label>
        <input
          type="date"
          required
          value={eventDate}
          onChange={(e) => setEventDate(e.target.value)}
          className="mt-1 w-full rounded-lg border border-[#E8DFD3] bg-white px-3 py-2 text-sm text-gray-800"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Event Location
        </label>
        <input
          type="text"
          required
          placeholder="e.g., Dhaka"
          value={eventLocation}
          onChange={(e) => setEventLocation(e.target.value)}
          className="mt-1 w-full rounded-lg border border-[#E8DFD3] bg-white px-3 py-2 text-sm text-gray-800"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Message (Optional)
        </label>
        <textarea
          rows={3}
          placeholder="Share event details or preferences..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="mt-1 w-full rounded-lg border border-[#E8DFD3] bg-white px-3 py-2 text-sm text-gray-800"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-[#713D4B] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#592F3B] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? "Sending Request..." : "Request Booking"}
      </button>
    </form>
  );
}

export default function ServiceDetailsPage() {
  const params = useParams<{ id: string }>();
  const serviceId = params?.id ?? "";

  const { data: session, isPending: sessionPending } = useSession();
  const userRole = session?.user?.role;

  const [service, setService] = useState<ServiceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadService = useCallback(async (id: string) => {
    if (!id) return;
    try {
      setError("");
      setLoading(true);
      const response = await fetch(`${API_BASE}/services/${id}`);
      const result: ApiResponse<ServiceDetail> = await response.json();

      if (!response.ok || !result.data) {
        throw new Error(result.message || "Unable to load service details.");
      }

      setService(result.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading this service.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!serviceId) return;

    const controller = new AbortController();

    async function fetchInitial() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_BASE}/services/${serviceId}`,
          { signal: controller.signal },
        );

        const result: ApiResponse<ServiceDetail> = await response.json();

        if (!response.ok || !result.data) {
          throw new Error(result.message || "Unable to load service details.");
        }

        setService(result.data);
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading this service.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void fetchInitial();

    return () => controller.abort();
  }, [serviceId]);

  if (loading && serviceId) {
    return (
      <main className="min-h-screen bg-[#FAF8F4] px-6 py-20 text-center text-[#713D4B]">
        Loading service details...
      </main>
    );
  }

  if (error || !service) {
    return (
      <main className="min-h-screen bg-[#FAF8F4] px-6 py-20">
        <div className="mx-auto max-w-xl rounded-xl border border-red-200 bg-white p-8 text-center">
          <p className="text-red-700">{error || "Service not found."}</p>
          <div className="mt-4 flex justify-center gap-4">
            {serviceId && (
              <button
                onClick={() => void loadService(serviceId)}
                className="rounded-lg border border-[#713D4B] px-4 py-2 text-sm text-[#713D4B]"
              >
                Try again
              </button>
            )}
            <Link
              href="/services"
              className="rounded-lg bg-[#713D4B] px-4 py-2 text-sm text-white"
            >
              Back to Services
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF8F4] px-6 py-12">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/services"
          className="text-sm font-medium text-[#713D4B] underline"
        >
          ← Back to Services
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-3">
          <div className="rounded-xl border border-[#E8DFD3] bg-white p-6 shadow-sm lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C5A477]">
              {service.category}
            </p>
            <h1 className="mt-2 font-serif text-3xl text-[#713D4B]">
              {service.serviceName}
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Location: {service.location}
            </p>

            <p className="mt-6 font-serif text-2xl font-semibold text-[#713D4B]">
              ৳{service.price.toLocaleString("en-BD")}
            </p>

            <div className="mt-6 border-t border-[#E8DFD3] pt-6">
              <h2 className="font-serif text-xl text-[#713D4B]">
                About This Service
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-gray-600">
                {service.description ||
                  "Professional wedding service tailored for your special day."}
              </p>
            </div>
          </div>

          <aside className="rounded-xl border border-[#E8DFD3] bg-white p-6 shadow-sm">
            <h2 className="font-serif text-xl text-[#713D4B]">
              Interested in this service?
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Submit a booking request for the vendor to review.
            </p>

            {sessionPending ? (
              <p className="mt-4 text-sm text-gray-500">
                Checking your account...
              </p>
            ) : userRole === "customer" ? (
              <BookingRequestForm serviceId={service._id} />
            ) : !session ? (
              <div className="mt-4">
                <p className="text-sm text-gray-600">
                  Please sign in with a customer account to request this service.
                </p>

                <Link
                  href="/login"
                  className="mt-4 block rounded-lg bg-[#713D4B] px-5 py-3 text-center text-sm font-medium text-white transition hover:bg-[#592F3B]"
                >
                  Sign In to Book
                </Link>
              </div>
            ) : (
              <p className="mt-4 rounded-lg bg-[#FAF8F4] p-3 text-sm text-gray-600">
                Booking requests are available for customer accounts only.
              </p>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}