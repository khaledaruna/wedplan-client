"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin, ArrowUpRight, UserRound } from "lucide-react";
import type { Service } from "@/lib/api";

interface ServiceCardProps {
  service: Service;
}

function getValidImageSrc(
  rawSrc?: string | string[] | null
): string | null {
  const imageUrl = Array.isArray(rawSrc)
    ? rawSrc.find((item) => typeof item === "string" && item.trim())
    : rawSrc;

  if (!imageUrl) return null;

  const trimmed = imageUrl.trim();

  if (trimmed.startsWith("/")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);

    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }

    return null;
  } catch {
    return null;
  }
}

export default function ServiceCard({ service }: ServiceCardProps) {
  const candidate = getValidImageSrc(service.images);
  const [errorSrc, setErrorSrc] = useState<string | null>(null);

  const showImage = Boolean(candidate && errorSrc !== candidate);
  const vendorName = service.vendor?.name || "Wedding Professional";

  return (
    <article className="group overflow-hidden rounded-2xl border border-border bg-card text-card-foreground transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-60 overflow-hidden bg-muted">
        {showImage && candidate ? (
          <Image
            src={candidate}
            alt={service.serviceName}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition duration-500 group-hover:scale-105"
            onError={() => setErrorSrc(candidate)}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            Service image coming soon
          </div>
        )}

        <span className="absolute left-4 top-4 rounded-full bg-card px-3 py-1 text-xs font-medium text-primary shadow-sm">
          {service.category}
        </span>
      </div>

      <div className="p-5">
        <h2 className="mb-3 text-xl font-semibold text-card-foreground">
          {service.serviceName}
        </h2>

        <p className="mb-3 line-clamp-2 text-sm leading-6 text-muted-foreground">
          {service.description}
        </p>

        <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
          <UserRound size={16} />
          <span>
            Vendor: <span className="font-medium text-card-foreground">{vendorName}</span>
          </span>
        </div>

        <div className="flex items-center justify-between border-t border-border pt-4">
          <div>
            <span className="block text-xs text-muted-foreground">
              Starting from
            </span>
            <span className="mt-1 block text-lg font-semibold text-primary">
              ৳{service.price.toLocaleString("en-BD")}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin size={16} />
            <span>{service.location}</span>
          </div>
        </div>

        <Link
          href={`/services/${service._id}`}
          className="mt-5 flex items-center justify-center gap-2 rounded-full border border-primary px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary hover:text-primary-foreground"
        >
          View Details
          <ArrowUpRight size={16} />
        </Link>
      </div>
    </article>
  );
}