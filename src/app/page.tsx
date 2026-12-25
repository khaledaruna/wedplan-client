import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Camera,
  Flower2,
  Heart,
  MapPin,
  Music,
  Sparkles,
  Utensils,
  ShieldCheck,
  Users,
  CalendarCheck,
} from "lucide-react";
import { getServices, type Service } from "@/lib/api";

export const dynamic = "force-dynamic";

const categories = [
  {
    name: "Photography & Videography",
    description: "Capture every beautiful moment",
    icon: Camera,
  },
  {
    name: "Wedding Venues",
    description: "Find your perfect celebration space",
    icon: Heart,
  },
  {
    name: "Decoration & Florist",
    description: "Create a magical atmosphere",
    icon: Flower2,
  },
  {
    name: "Catering Services",
    description: "Delight guests with every bite",
    icon: Utensils,
  },
  {
    name: "Makeup & Styling",
    description: "Look and feel your best",
    icon: Sparkles,
  },
  {
    name: "Wedding Fashion",
    description: "Find your perfect wedding look",
    icon: Music,
  },
];

const steps = [
  {
    number: "01",
    title: "Discover",
    description:
      "Explore wedding professionals, venues, and services that match your vision.",
  },
  {
    number: "02",
    title: "Connect",
    description:
      "Compare your options and send booking requests directly to vendors.",
  },
  {
    number: "03",
    title: "Celebrate",
    description:
      "Bring your wedding plans together and enjoy your special day.",
  },
];

const benefits = [
  {
    icon: ShieldCheck,
    title: "Trusted Professionals",
    description:
      "Discover services reviewed and approved by the WedPlan team.",
  },
  {
    icon: Users,
    title: "Everything in One Place",
    description:
      "Explore photographers, venues, decorators, caterers and more.",
  },
  {
    icon: CalendarCheck,
    title: "Simple Booking",
    description:
      "Send booking requests and manage your wedding service arrangements.",
  },
];

function getServiceImage(images: Service["images"]): string | null {
  const image = Array.isArray(images) ? images[0] : images;

  if (!image || typeof image !== "string") {
    return null;
  }

  const trimmed = image.trim();

  if (trimmed.startsWith("/")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);

    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? trimmed
      : null;
  } catch {
    return null;
  }
}

async function getFeaturedServices(): Promise<Service[]> {
  try {
    const services = await getServices();

    // Prefer services with a real vendor profile.
    const sortedServices = [...services].sort((a, b) => {
      const aHasVendor = Boolean(
        a.vendor?.name && a.vendor.name !== "Wedding Professional"
      );
      const bHasVendor = Boolean(
        b.vendor?.name && b.vendor.name !== "Wedding Professional"
      );

      return Number(bHasVendor) - Number(aHasVendor);
    });

    return sortedServices.slice(0, 6);
  } catch (error) {
    console.error("Homepage featured services error:", error);
    return [];
  }
}

export default async function Home() {
  const featuredServices = await getFeaturedServices();

  return (
    <main className="flex-1 bg-background text-foreground">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="relative flex min-h-[620px] items-center bg-cover bg-center"
          style={{
            backgroundImage:
              "linear-gradient(90deg, rgba(35,25,28,0.76) 0%, rgba(35,25,28,0.48) 48%, rgba(35,25,28,0.08) 100%), url('https://images.unsplash.com/photo-1519741497674-611481863552?w=2000&q=90')",
          }}
        >
          <div className="mx-auto w-full max-w-7xl px-5 py-24 lg:px-8">
            <div className="max-w-2xl text-white">
              <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-4 py-2 text-xs tracking-[0.2em] uppercase backdrop-blur-sm">
                <Sparkles size={14} />
                Your love story, beautifully planned
              </span>

              <h1 className="font-[family-name:var(--font-cormorant)] text-6xl leading-[1.05] font-medium sm:text-7xl lg:text-8xl">
                Every detail.
                <br />
                Every moment.
                <br />
                <span className="italic text-[#E6CDAA]">
                  Simply magical.
                </span>
              </h1>

              <p className="mt-7 max-w-lg text-base leading-8 text-white/85 sm:text-lg">
                Discover trusted wedding professionals and find everything
                you need to create a celebration that feels truly yours.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link
                  href="#featured"
                  className="inline-flex items-center gap-2 rounded-full bg-[#C5A477] px-7 py-4 text-sm font-semibold text-[#30282A] transition hover:bg-[#D6B98F]"
                >
                  Explore Services
                  <ArrowRight size={17} />
                </Link>

                <Link
                  href="#how-it-works"
                  className="rounded-full border border-white/60 px-7 py-4 text-sm font-medium text-white transition hover:bg-white/10"
                >
                  How It Works
                </Link>
              </div>
            </div>
          </div>

          <div className="absolute right-8 bottom-8 hidden items-center gap-3 text-white/80 lg:flex">
            <span className="h-px w-12 bg-white/70" />
            <span className="text-xs tracking-[0.2em] uppercase">
              Made for your forever
            </span>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section
        id="categories"
        className="mx-auto max-w-7xl px-5 py-24 lg:px-8"
      >
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.25em] text-[#A77C83] uppercase">
            Find everything in one place
          </p>

          <h2 className="mt-4 font-[family-name:var(--font-cormorant)] text-5xl font-medium text-foreground sm:text-6xl">
            Explore Wedding Services
          </h2>

          <p className="mt-4 leading-7 text-muted-foreground">
            From the first flower to the final dance, discover the people who
            will make your day unforgettable.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <Link
                href={`/services?category=${encodeURIComponent(category.name)}`}
                key={category.name}
                className="group flex items-center gap-5 rounded-2xl border border-border bg-card p-6 text-card-foreground transition duration-300 hover:-translate-y-1 hover:border-[#C5A477] hover:shadow-lg hover:shadow-primary/5"
              >
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-secondary text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon size={23} strokeWidth={1.6} />
                </span>

                <span>
                  <span className="block font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-foreground">
                    {category.name}
                  </span>

                  <span className="mt-1 block text-sm text-muted-foreground">
                    {category.description}
                  </span>
                </span>

                <ArrowRight
                  size={17}
                  className="ml-auto shrink-0 text-muted-foreground transition group-hover:translate-x-1"
                />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Services */}
      <section id="featured" className="bg-secondary py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.25em] text-[#A77C83] uppercase">
                Discover wedding professionals
              </p>

              <h2 className="mt-3 font-[family-name:var(--font-cormorant)] text-5xl font-medium text-foreground sm:text-6xl">
                Featured Services
              </h2>

              <p className="mt-3 text-muted-foreground">
                Explore real services available on WedPlan.
              </p>
            </div>

            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition hover:gap-3"
            >
              View All Services <ArrowRight size={17} />
            </Link>
          </div>

          {featuredServices.length > 0 ? (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {featuredServices.map((service) => {
                const image = getServiceImage(service.images);

                return (
                  <article
                    key={service._id}
                    className="group overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div className="relative h-64 overflow-hidden bg-muted">
                      {image ? (
                        <Image
                          src={image}
                          alt={service.serviceName}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                          Service image unavailable
                        </div>
                      )}

                      <span className="absolute top-4 left-4 rounded-full bg-card/90 px-4 py-2 text-xs font-semibold text-primary backdrop-blur-sm">
                        {service.category}
                      </span>
                    </div>

                    <div className="p-6">
                      <h3 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-foreground">
                        {service.serviceName}
                      </h3>

                      <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin size={15} />
                        {service.location}
                      </p>

                      <p className="mt-2 text-sm text-muted-foreground">
                        Vendor:{" "}
                        <span className="font-medium text-foreground">
                          {service.vendor?.name || "Wedding Professional"}
                        </span>
                      </p>

                      <div className="mt-5 flex items-center justify-between border-t border-border pt-5">
                        <div>
                          <span className="block text-xs text-muted-foreground">
                            Starting from
                          </span>

                          <span className="mt-1 block text-lg font-semibold text-primary">
                            ৳{service.price.toLocaleString("en-BD")}
                          </span>
                        </div>

                        <Link
                          href={`/services/${service._id}`}
                          className="rounded-full border border-primary px-5 py-2.5 text-sm font-medium text-primary transition hover:bg-primary hover:text-primary-foreground"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-border bg-card px-6 py-14 text-center">
              <h3 className="text-xl font-semibold text-foreground">
                Services are coming soon
              </h3>

              <p className="mt-3 text-sm text-muted-foreground">
                We could not load featured services right now. Please explore
                the services page or try again later.
              </p>

              <Link
                href="/services"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground"
              >
                Browse Services <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Why Choose WedPlan */}
      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.25em] text-[#A77C83] uppercase">
            Your day deserves the best
          </p>

          <h2 className="mt-4 font-[family-name:var(--font-cormorant)] text-5xl font-medium text-foreground sm:text-6xl">
            Why Choose WedPlan?
          </h2>

          <p className="mt-4 leading-7 text-muted-foreground">
            We make discovering and connecting with wedding professionals
            easier, so you can focus on the moments that matter.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <article
                key={benefit.title}
                className="rounded-2xl border border-border bg-card p-8 text-center transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-secondary text-primary">
                  <Icon size={27} strokeWidth={1.6} />
                </span>

                <h3 className="mt-6 font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-foreground">
                  {benefit.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {benefit.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="mx-auto max-w-7xl px-5 py-24 lg:px-8"
      >
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.25em] text-[#A77C83] uppercase">
            Your journey starts here
          </p>

          <h2 className="mt-4 font-[family-name:var(--font-cormorant)] text-5xl font-medium text-foreground sm:text-6xl">
            Planning Made Beautifully Simple
          </h2>
        </div>

        <div className="grid gap-10 md:grid-cols-3">
          {steps.map((step) => (
            <div key={step.number} className="text-center">
              <span className="mx-auto flex size-16 items-center justify-center rounded-full border border-[#C5A477] font-[family-name:var(--font-cormorant)] text-2xl text-primary">
                {step.number}
              </span>

              <h3 className="mt-6 font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-foreground">
                {step.title}
              </h3>

              <p className="mx-auto mt-3 max-w-xs text-sm leading-7 text-muted-foreground">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </main>
  );
}