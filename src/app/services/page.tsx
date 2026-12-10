"use client";

import { useEffect, useMemo, useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ServiceFilters, {
  type SortOrder,
} from "@/components/services/ServiceFilters";
import ServiceGrid from "@/components/services/ServiceGrid";
import { getServices, type Service } from "@/lib/api";

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("default");

  useEffect(() => {
    let isMounted = true;

    const fetchServices = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getServices();

        if (isMounted) {
          setServices(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading services."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchServices();

    return () => {
      isMounted = false;
    };
  }, [retryCount]);

  const categories = useMemo(
    () => [...new Set(services.map((service) => service.category))].sort(),
    [services]
  );

  const locations = useMemo(
    () => [...new Set(services.map((service) => service.location))].sort(),
    [services]
  );

  const filteredServices = useMemo(() => {
    let result = [...services];

    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase().trim();

      result = result.filter((service) =>
        service.serviceName.toLowerCase().includes(search)
      );
    }

    if (selectedCategory) {
      result = result.filter(
        (service) => service.category === selectedCategory
      );
    }

    if (selectedLocation) {
      result = result.filter(
        (service) => service.location === selectedLocation
      );
    }

    if (sortOrder === "low-high") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortOrder === "high-low") {
      result.sort((a, b) => b.price - a.price);
    }

    return result;
  }, [
    services,
    searchTerm,
    selectedCategory,
    selectedLocation,
    sortOrder,
  ]);

  const resetFilters = () => {
    setSearchTerm("");
    setSelectedCategory("");
    setSelectedLocation("");
    setSortOrder("default");
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#FAF8F4]">
        <section className="border-b border-[#eee7df] bg-white px-5 py-16 text-center sm:py-20">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-[#b08b68]">
            Make Your Day Special
          </p>

          <h1 className="font-[var(--font-cormorant)] text-4xl font-semibold text-[#392d2b] sm:text-5xl">
            Explore Wedding Services
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#827773] sm:text-base">
            Discover trusted wedding professionals and find the perfect
            services to bring your dream celebration to life.
          </p>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-12 sm:py-16">
          <ServiceFilters
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            selectedLocation={selectedLocation}
            setSelectedLocation={setSelectedLocation}
            sortOrder={sortOrder}
            setSortOrder={setSortOrder}
            categories={categories}
            locations={locations}
            onReset={resetFilters}
          />

          <div className="mb-6 mt-10 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-[#392d2b]">
              Available Services
            </h2>

            {!loading && !error && (
              <p className="text-sm text-[#827773]">
                {filteredServices.length}{" "}
                {filteredServices.length === 1 ? "service" : "services"} found
              </p>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div
                  key={item}
                  className="h-96 animate-pulse rounded-2xl bg-[#eee7df]"
                />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-white px-6 py-12 text-center">
              <h3 className="mb-2 text-xl font-semibold text-[#392d2b]">
                Unable to load services
              </h3>

              <p className="mb-5 text-sm text-red-600">{error}</p>

              <button
                type="button"
                onClick={() => setRetryCount((count) => count + 1)}
                className="rounded-lg bg-[#713d4b] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#5b303c]"
              >
                Try Again
              </button>
            </div>
          ) : (
            <ServiceGrid services={filteredServices} />
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}