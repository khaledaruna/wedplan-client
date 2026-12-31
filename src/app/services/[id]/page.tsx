"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

interface ServiceDetail {
  _id: string;
  serviceName: string;
  category: string;
  price: number;
  location: string;
  description?: string;
  createdAt?: string;
  images?: string[] | string;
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

function getImageUrls(images?: string[] | string): string[] {
  const values = Array.isArray(images)
    ? images
    : typeof images === "string"
      ? [images]
      : [];

  return [...new Set(
    values
      .map((url) => url.trim())
      .filter((url) => {
        if (!url) return false;
        if (url.startsWith("/")) return true;

        try {
          const parsed = new URL(url);
          return parsed.protocol === "https:" || parsed.protocol === "http:";
        } catch {
          return false;
        }
      }),
  )];
}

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
          className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300"
        >
          {error}
        </p>
      )}

      {success && (
        <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-800 dark:text-green-300">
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
        <label className="block text-sm font-medium text-card-foreground">
          Event Date
        </label>
        <input
          type="date"
          required
          value={eventDate}
          onChange={(e) => setEventDate(e.target.value)}
          className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-card-foreground">
          Event Location
        </label>
        <input
          type="text"
          required
          placeholder="e.g., Dhaka"
          value={eventLocation}
          onChange={(e) => setEventLocation(e.target.value)}
          className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-card-foreground">
          Message (Optional)
        </label>
        <textarea
          rows={3}
          placeholder="Share event details or preferences..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? "Sending Request..." : "Request Booking"}
      </button>
    </form>
  );
}

export default function ServiceDetailsPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const serviceId = params?.id ?? "";

  const { data: session, isPending: sessionPending } = useSession();
  const userRole = session?.user?.role;

    useEffect(() => {
    if (sessionPending) return;

    if (!session) {
      const next = `/services/${encodeURIComponent(serviceId)}`;

      router.replace(`/login?next=${encodeURIComponent(next)}`);
    }
  }, [session, sessionPending, serviceId, router]);

  const [service, setService] = useState<ServiceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<string[]>([]);

  const loadService = useCallback(async (id: string) => {
    if (!id) return;

    try {
      setError("");
      setLoading(true);
      setSelectedImage(null);
      setFailedImages([]);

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
    if (sessionPending || !session || !serviceId) return;

    const controller = new AbortController();

    async function fetchInitial() {
      try {
        setLoading(true);
        setError("");
        setSelectedImage(null);
        setFailedImages([]);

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
    }, [serviceId, session, sessionPending]);

    if (sessionPending || !session || (loading && serviceId)) {
    return (
      <main className="min-h-screen bg-background px-6 py-20 text-center text-primary">
        Loading service details...
      </main>
    );
  }

  if (error || !service) {
    return (
      <main className="min-h-screen bg-background px-6 py-20">
        <div className="mx-auto max-w-xl rounded-xl border border-red-500/30 bg-card p-8 text-center">
          <p className="text-red-700 dark:text-red-300">
            {error || "Service not found."}
          </p>

          <div className="mt-4 flex justify-center gap-4">
            {serviceId && (
              <button
                onClick={() => void loadService(serviceId)}
                className="rounded-lg border border-primary px-4 py-2 text-sm text-primary"
              >
                Try again
              </button>
            )}

            <Link
              href="/services"
              className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground"
            >
              Back to Services
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const images = getImageUrls(service.images);

  const activeImage =
    selectedImage && images.includes(selectedImage)
      ? selectedImage
      : images[0];

  const imageIsAvailable =
    Boolean(activeImage) && !failedImages.includes(activeImage!);

  return (
    <main className="min-h-screen bg-background px-4 py-10 text-foreground sm:px-6 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/services"
          className="text-sm font-medium text-primary underline"
        >
          ← Back to Services
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-3">
          <section className="min-w-0 rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm sm:p-6 lg:col-span-2">
            {/* Service image gallery */}
            <div className="mb-6">
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-muted">
                {imageIsAvailable ? (
                  <Image
                    src={activeImage!}
                    alt={service.serviceName}
                    fill
                    priority
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 66vw"
                    className="object-cover"
                    onError={() => {
                      setFailedImages((previous) =>
                        previous.includes(activeImage!)
                          ? previous
                          : [...previous, activeImage!],
                      );
                    }}
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
                    <span className="text-4xl">♡</span>
                    <p className="text-sm">Service image unavailable</p>
                  </div>
                )}
              </div>

              {images.length > 1 && (
                <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
                  {images.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      onClick={() => setSelectedImage(image)}
                      aria-label={`View service image ${index + 1}`}
                      aria-pressed={activeImage === image}
                      className={`relative aspect-square overflow-hidden rounded-lg border-2 transition ${
                        activeImage === image
                          ? "border-primary"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      {!failedImages.includes(image) ? (
                        <Image
                          src={image}
                          alt={`${service.serviceName} image ${index + 1}`}
                          fill
                          unoptimized
                          sizes="120px"
                          className="object-cover"
                          onError={() => {
                            setFailedImages((previous) =>
                              previous.includes(image)
                                ? previous
                                : [...previous, image],
                            );
                          }}
                        />
                      ) : (
                        <span className="flex h-full items-center justify-center bg-muted text-xs text-muted-foreground">
                          Unavailable
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <p className="text-xs font-semibold uppercase tracking-wider text-accent">
              {service.category}
            </p>

            <h1 className="mt-2 font-serif text-3xl text-primary">
              {service.serviceName}
            </h1>

            <p className="mt-2 text-sm text-muted-foreground">
              Location: {service.location}
            </p>

            <p className="mt-6 font-serif text-2xl font-semibold text-primary">
              ৳{service.price.toLocaleString("en-BD")}
            </p>

            <div className="mt-6 border-t border-border pt-6">
              <h2 className="font-serif text-xl text-primary">
                About This Service
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {service.description ||
                  "Professional wedding service tailored for your special day."}
              </p>
            </div>
          </section>

          <aside className="h-fit rounded-xl border border-border bg-card p-6 text-card-foreground shadow-sm">
            <h2 className="font-serif text-xl text-primary">
              Interested in this service?
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Submit a booking request for the vendor to review.
            </p>

            {sessionPending ? (
              <p className="mt-4 text-sm text-muted-foreground">
                Checking your account...
              </p>
            ) : userRole === "customer" ? (
              <BookingRequestForm serviceId={service._id} />
            ) : !session ? (
              <div className="mt-4">
                <p className="text-sm text-muted-foreground">
                  Please sign in with a customer account to request this service.
                </p>

                <Link
                  href="/login"
                  className="mt-4 block rounded-lg bg-primary px-5 py-3 text-center text-sm font-medium text-primary-foreground transition hover:opacity-90"
                >
                  Sign In to Book
                </Link>
              </div>
            ) : (
              <p className="mt-4 rounded-lg bg-secondary p-3 text-sm text-secondary-foreground">
                Booking requests are available for customer accounts only.
              </p>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}