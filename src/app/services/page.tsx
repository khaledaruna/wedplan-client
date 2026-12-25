"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Sparkles } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ServiceFilters, {
  type SortOrder,
} from "@/components/services/ServiceFilters";
import ServiceGrid from "@/components/services/ServiceGrid";
import { getServices, type Service } from "@/lib/api";

const CATEGORY_OPTIONS = [
  "Photography & Videography",
  "Wedding Venues",
  "Decoration & Florist",
  "Catering Services",
  "Makeup & Styling",
  "Wedding Fashion",
];

function normalizeCategory(value: string): string {
  const normalized = value.trim().toLowerCase();
  if (
    normalized === "decoration & florists" ||
    normalized === "decoration & florist"
  ) {
    return "decoration";
  }
  return normalized;
}

function ServicesContent() {
  const searchParams = useSearchParams();
  const categoryFromUrl = searchParams.get("category")?.trim() || "";

  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [manualCategory, setManualCategory] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("default");
  const [retryCount, setRetryCount] = useState(0);

  const selectedCategory = manualCategory ?? categoryFromUrl;

  // Load services. Increasing retryCount triggers another request.
  useEffect(() => {
    let isMounted = true;

    async function loadServices() {
      try {
        setLoading(true);
        setError(null);
        const data = await getServices();
        if (isMounted) {
          setServices(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error ? err.message : "Failed to load services."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadServices();

    return () => {
      isMounted = false;
    };
  }, [retryCount]);

  // Create location options from the available services.
  const locations = useMemo(() => {
    return Array.from(
      new Set(
        services
          .map((service) => service.location.trim())
          .filter(Boolean)
      )
    ).sort((a, b) => a.localeCompare(b));
  }, [services]);

  // Apply search, category, location, and price filters.
  const filteredServices = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const results = services.filter((service) => {
      const matchesCategory =
        !selectedCategory ||
        normalizeCategory(service.category) ===
          normalizeCategory(selectedCategory);
      const matchesLocation =
        !selectedLocation || service.location === selectedLocation;
      const vendorName = service.vendor?.name?.toLowerCase() ?? "";
      const matchesSearch =
        !query ||
        service.serviceName.toLowerCase().includes(query) ||
        service.category.toLowerCase().includes(query) ||
        service.location.toLowerCase().includes(query) ||
        service.description.toLowerCase().includes(query) ||
        vendorName.includes(query);

      return matchesCategory && matchesLocation && matchesSearch;
    });

    if (sortOrder === "low-high") {
      results.sort((a, b) => a.price - b.price);
    } else if (sortOrder === "high-low") {
      results.sort((a, b) => b.price - a.price);
    }

    return results;
  }, [services, searchTerm, selectedCategory, selectedLocation, sortOrder]);

  function resetFilters() {
    setSearchTerm("");
    setManualCategory("");
    setSelectedLocation("");
    setSortOrder("default");
  }

  return (
    <main className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <section className="border-b border-border bg-secondary/60 py-14">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.25em] text-[#A77C83] uppercase">
            <Sparkles size={14} />
            Curated Marketplace
          </p>

          <h1 className="mt-3 font-[family-name:var(--font-cormorant)] text-5xl font-medium sm:text-6xl">
            Wedding Services
          </h1>

          <p className="mt-3 max-w-2xl text-muted-foreground">
            Browse approved photographers, venues, decorators, caterers, and
            stylists across Bangladesh.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl flex-1 px-5 py-12 lg:px-8">
        <ServiceFilters
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          selectedCategory={selectedCategory}
          setSelectedCategory={(value) => setManualCategory(value)}
          selectedLocation={selectedLocation}
          setSelectedLocation={setSelectedLocation}
          sortOrder={sortOrder}
          setSortOrder={setSortOrder}
          categories={CATEGORY_OPTIONS}
          locations={locations}
          onReset={resetFilters}
        />

        <div className="mt-8">
          {loading ? (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-96 animate-pulse rounded-2xl border border-border bg-card"
                />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-border bg-card px-6 py-14 text-center">
              <h2 className="text-xl font-semibold text-foreground">
                Could not load services
              </h2>

              <p className="mt-2 text-sm text-muted-foreground">{error}</p>

              <button
                type="button"
                onClick={() => setRetryCount((count) => count + 1)}
                className="mt-5 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
              >
                Try Again
              </button>
            </div>
          ) : (
            <>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">
                  Showing{" "}
                  <span className="font-semibold text-foreground">
                    {filteredServices.length}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-foreground">
                    {services.length}
                  </span>{" "}
                  services
                </p>

                {(searchTerm ||
                  selectedCategory ||
                  selectedLocation ||
                  sortOrder !== "default") && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-sm font-medium text-primary transition hover:opacity-75"
                  >
                    Clear all filters
                  </button>
                )}
              </div>

              <ServiceGrid services={filteredServices} />
            </>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}

export default function ServicesPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen flex-col bg-background text-foreground">
          <Navbar />

          <section className="mx-auto w-full max-w-7xl flex-1 px-5 py-14 lg:px-8">
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-96 animate-pulse rounded-2xl border border-border bg-card"
                />
              ))}
            </div>
          </section>

          <Footer />
        </main>
      }
    >
      <ServicesContent />
    </Suspense>
  );
}