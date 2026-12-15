"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type ServiceStatus = "pending" | "approved" | "rejected";

interface AdminService {
  _id: string;
  serviceName: string;
  category: string;
  price: number;
  location: string;
  vendorId: string;
  status: ServiceStatus;
  isActive: boolean;
  createdAt?: string;
}

type FilterType = "all" | ServiceStatus;

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const ADMIN_SERVICES_URL = API_URL.endsWith("/api")
  ? `${API_URL}/admin/services`
  : `${API_URL}/api/admin/services`;

async function requestAdminServices(): Promise<AdminService[]> {
  const tokenResponse = await fetch("/api/auth/token");
  if (!tokenResponse.ok) {
    throw new Error("Failed to retrieve admin token.");
  }

  const tokenData = await tokenResponse.json();
  if (!tokenData.token) {
    throw new Error("Please sign in again to continue.");
  }

  const response = await fetch(ADMIN_SERVICES_URL, {
    headers: {
      Authorization: `Bearer ${tokenData.token}`,
    },
    cache: "no-store",
  });

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message || "Failed to load services.");
  }

  return result.data ?? [];
}

export default function AdminDashboardPage() {
  const [services, setServices] = useState<AdminService[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    requestAdminServices()
      .then((data) => {
        if (isMounted) {
          setServices(data);
          setError("");
        }
      })
      .catch((err: unknown) => {
        if (isMounted) {
          setError(
            err instanceof Error ? err.message : "Something went wrong."
          );
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleRefresh() {
    try {
      setLoading(true);
      setError("");
      const data = await requestAdminServices();
      setServices(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  const statistics = useMemo(
    () => ({
      total: services.length,
      pending: services.filter((item) => item.status === "pending").length,
      approved: services.filter((item) => item.status === "approved").length,
      rejected: services.filter((item) => item.status === "rejected").length,
    }),
    [services]
  );

  const filteredServices = services.filter(
    (service) => filter === "all" || service.status === filter
  );

  async function reviewService(
    serviceId: string,
    action: "approve" | "reject"
  ) {
    try {
      setProcessingId(serviceId);
      setError("");
      setMessage("");

      const tokenResponse = await fetch("/api/auth/token");
      const tokenData = await tokenResponse.json();

      if (!tokenResponse.ok || !tokenData.token) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const response = await fetch(
        `${ADMIN_SERVICES_URL}/${serviceId}/${action}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${tokenData.token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to update service.");
      }

      setServices((previous) =>
        previous.map((service) =>
          service._id === serviceId
            ? {
                ...service,
                status: action === "approve" ? "approved" : "rejected",
              }
            : service
        )
      );

      setMessage(result.message || `Service ${action}d successfully.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setProcessingId(null);
    }
  }

  const statusStyle: Record<ServiceStatus, string> = {
    pending: "bg-amber-50 text-amber-700",
    approved: "bg-green-50 text-green-700",
    rejected: "bg-red-50 text-red-700",
  };

  return (
    <main className="min-h-screen bg-[#FAF8F4] px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A477]">
              WedPlan Administration
            </p>
            <h1 className="mt-2 font-serif text-4xl text-[#713D4B]">
              Admin Dashboard
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Monitor and manage wedding services across the platform.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => void handleRefresh()}
              disabled={loading}
              className="rounded-lg border border-[#E8DFD3] bg-white px-4 py-2.5 text-sm font-medium text-[#713D4B] hover:bg-[#F5EFE8] disabled:opacity-50"
            >
              Refresh
            </button>
            <Link
              href="/"
              className="rounded-lg bg-[#713D4B] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#5D303D]"
            >
              Back to Website
            </Link>
          </div>
        </header>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Total Services",
              value: statistics.total,
              color: "text-[#713D4B]",
            },
            {
              label: "Pending Review",
              value: statistics.pending,
              color: "text-amber-600",
            },
            {
              label: "Approved Services",
              value: statistics.approved,
              color: "text-green-700",
            },
            {
              label: "Rejected Services",
              value: statistics.rejected,
              color: "text-red-600",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-[#E8DFD3] bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className={`mt-3 text-3xl font-semibold ${stat.color}`}>
                {loading ? "..." : stat.value}
              </p>
            </div>
          ))}
        </section>

        <section className="overflow-hidden rounded-xl border border-[#E8DFD3] bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E8DFD3] p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-serif text-2xl text-[#713D4B]">
                Manage Services
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Review vendor submissions and control service publication.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {(["all", "pending", "approved", "rejected"] as FilterType[]).map(
                (item) => (
                  <button
                    key={item}
                    onClick={() => setFilter(item)}
                    className={`rounded-full px-3 py-2 text-xs font-semibold capitalize transition ${
                      filter === item
                        ? "bg-[#713D4B] text-white"
                        : "bg-[#F5F0E9] text-gray-600 hover:bg-[#EDE3D9]"
                    }`}
                  >
                    {item}
                  </button>
                )
              )}
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm text-gray-500">
              Loading services...
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="p-12 text-center">
              <p className="font-medium text-[#713D4B]">No services found</p>
              <p className="mt-2 text-sm text-gray-500">
                There are no services in this category right now.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-[#FAF8F4] text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Service</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Price</th>
                    <th className="px-5 py-4">Location</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EAE2]">
                  {filteredServices.map((service) => (
                    <tr key={service._id} className="hover:bg-[#FDFBF8]">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#713D4B]">
                          {service.serviceName}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          ID: {service._id}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {service.category}
                      </td>
                      <td className="px-5 py-4 font-medium text-gray-700">
                        ৳{service.price.toLocaleString("en-BD")}
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {service.location}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle[service.status]}`}
                        >
                          {service.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        {service.status === "pending" ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() =>
                                void reviewService(service._id, "approve")
                              }
                              disabled={processingId === service._id}
                              className="rounded-md bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                            >
                              {processingId === service._id
                                ? "..."
                                : "Approve"}
                            </button>
                            <button
                              onClick={() =>
                                void reviewService(service._id, "reject")
                              }
                              disabled={processingId === service._id}
                              className="rounded-md bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">
                            Reviewed
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <p className="mt-6 text-center text-xs text-gray-400">
          WedPlan Admin Panel · Service moderation
        </p>
      </div>
    </main>
  );
}