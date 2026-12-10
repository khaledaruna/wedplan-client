
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { getServiceById, type Service } from "@/lib/api";

interface ServiceDetailsPageProps {
  params: Promise<{ id: string }>;
}

function formatCreatedDate(
  createdAt?: Service["createdAt"],
): string | null {
  if (!createdAt) return null;

  const rawDate =
    typeof createdAt === "string" ? createdAt : createdAt.$date;

  const parsedDate = new Date(rawDate);

  if (Number.isNaN(parsedDate.getTime())) return null;

  return parsedDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatPrice(price: number): string {
  return `৳${price.toLocaleString("en-BD")}`;
}

export default async function ServiceDetailsPage({
  params,
}: ServiceDetailsPageProps) {
  const { id } = await params;

  let service: Service;

  try {
    service = await getServiceById(id);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load service details.";

    if (message.toLowerCase().includes("not found")) {
      notFound();
    }

    console.error("Service details page error:", error);

    return (
      <>
        <Navbar />

        <main className="flex flex-1 items-center justify-center px-4 py-20">
          <div className="w-full max-w-lg rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <h1 className="text-2xl font-semibold text-red-900">
              Unable to Load Service
            </h1>

            <p className="mt-3 text-sm leading-6 text-red-700">
              {message}
            </p>

            <Link
              href="/services"
              className="mt-6 inline-flex rounded-full bg-[#713d4b] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#5d303d]"
            >
              Back to Services
            </Link>
          </div>
        </main>

        <Footer />
      </>
    );
  }

  const formattedDate = formatCreatedDate(service.createdAt);

  const primaryImage =
    Array.isArray(service.images) && service.images.length > 0
      ? service.images[0]
      : null;

  return (
    <>
      <Navbar />

      <main className="flex-1 bg-[#faf8f4]">
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          {/* Back Navigation */}
          <div className="mb-8">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#827773] transition hover:text-[#713d4b]"
            >
              <span aria-hidden="true">←</span>
              Back to Services
            </Link>
          </div>

          {/* Service Details */}
          <div className="grid items-start gap-10 md:grid-cols-2 md:gap-12">
            {/* Service Image */}
            <div className="relative h-80 w-full overflow-hidden rounded-3xl border border-[#eee7df] bg-[#f5f0e9] shadow-sm md:h-[480px]">
              {primaryImage ? (
                <Image
                  src={primaryImage}
                  alt={service.serviceName}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                  <span className="text-5xl text-[#c5a477]">✧</span>

                  <p className="mt-4 text-lg font-medium text-[#713d4b]">
                    Image Coming Soon
                  </p>

                  <p className="mt-2 text-sm text-[#827773]">
                    {service.category}
                  </p>
                </div>
              )}
            </div>

            {/* Service Information */}
            <div className="flex flex-col">
              <div>
                <span className="inline-flex rounded-full bg-[#efe5e5] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#713d4b]">
                  {service.category}
                </span>

                <h1 className="mt-5 font-serif text-3xl font-semibold leading-tight text-[#392d2b] sm:text-4xl">
                  {service.serviceName}
                </h1>

                <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm text-[#827773]">
                  <p>
                    <span className="font-semibold text-[#392d2b]">
                      Location:
                    </span>{" "}
                    {service.location}
                  </p>

                  {formattedDate && (
                    <p>
                      <span className="font-semibold text-[#392d2b]">
                        Listed:
                      </span>{" "}
                      {formattedDate}
                    </p>
                  )}
                </div>

                <div className="mt-7 border-y border-[#e9dfd5] py-6">
                  <p className="text-sm font-medium text-[#827773]">
                    Service Price
                  </p>

                  <p className="mt-2 text-3xl font-bold text-[#713d4b]">
                    {formatPrice(service.price)}
                  </p>
                </div>

                <div className="mt-7">
                  <h2 className="font-serif text-2xl font-semibold text-[#392d2b]">
                    About This Service
                  </h2>

                  <p className="mt-4 whitespace-pre-line text-base leading-8 text-[#716561]">
                    {service.description}
                  </p>
                </div>
              </div>

              {/* Temporary Booking Notice */}
              <div className="mt-9 rounded-2xl border border-[#e9dfd5] bg-white p-5">
                <h2 className="font-semibold text-[#392d2b]">
                  Interested in this service?
                </h2>

                <p className="mt-2 text-sm leading-6 text-[#827773]">
                  Booking requests will be available soon. Please check back
                  to reserve this service for your special day.
                </p>

                <Link
                  href="/services"
                  className="mt-5 inline-flex items-center justify-center rounded-full bg-[#713d4b] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#5d303d]"
                >
                  Explore More Services
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
