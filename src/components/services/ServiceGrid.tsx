
import type { Service } from "@/lib/api";
import ServiceCard from "./ServiceCard";

interface ServiceGridProps {
  services: Service[];
}

export default function ServiceGrid({
  services,
}: ServiceGridProps) {
  if (services.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#d9cbbd] bg-[#faf8f4] px-6 py-16 text-center">
        <h3 className="mb-2 text-xl font-semibold text-[#392d2b]">
          No services found
        </h3>

        <p className="text-sm text-[#827773]">
          Try changing your search or filters.
          New wedding services will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
      {services.map((service) => (
        <ServiceCard
          key={service._id}
          service={service}
        />
      ))}
    </div>
  );
}
