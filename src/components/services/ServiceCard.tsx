import Image from "next/image";
import Link from "next/link";
import { MapPin, ArrowUpRight } from "lucide-react";
import type { Service } from "@/lib/api";

interface ServiceCardProps {
  service: Service;
}

export default function ServiceCard({
  service,
}: ServiceCardProps) {
  const image = service.images?.[0];

  return (
    <article className="group overflow-hidden rounded-2xl border border-[#eee7df] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      {/* Service Image */}
      <div className="relative h-60 overflow-hidden bg-[#f5f0e9]">
        {image ? (
        <Image
            src={image}
            alt={service.serviceName}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition duration-500 group-hover:scale-105"
        />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-[#9b8b7c]">
            Service image coming soon
          </div>
        )}

        <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#713d4b] shadow-sm">
          {service.category}
        </span>
      </div>

      {/* Service Information */}
      <div className="p-5">
        <div className="mb-3 flex items-start justify-between gap-3">
          <h2 className="text-xl font-semibold text-[#392d2b]">
            {service.serviceName}
          </h2>

          <p className="shrink-0 text-lg font-semibold text-[#713d4b]">
            ৳{service.price.toLocaleString("en-BD")}
          </p>
        </div>

        <p className="mb-4 line-clamp-2 text-sm leading-6 text-[#827773]">
          {service.description}
        </p>

        <div className="flex items-center justify-between border-t border-[#eee7df] pt-4">
          <div className="flex items-center gap-1.5 text-sm text-[#827773]">
            <MapPin size={16} />
            <span>{service.location}</span>
          </div>

          <Link
            href={`/services/${service._id}`}
            className="flex items-center gap-1 text-sm font-semibold text-[#713d4b] transition hover:text-[#a46d7c]"
          >
            View Details
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}
