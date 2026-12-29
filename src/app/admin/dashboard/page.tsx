"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";

type ServiceStatus = "pending" | "approved" | "rejected";
type UserRole = "customer" | "vendor";
type UserFilter = "all" | UserRole;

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

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  image: string | null;
  isBlocked: boolean;
  createdAt?: string | null;
}

interface AdminTransaction {
  id: string;
  userId: string;
  customerEmail: string | null;
  amount: number;
  currency: string;
  status: string;
  stripeCheckoutSessionId: string;
  stripeSubscriptionId: string | null;
  createdAt: string;
}

type FilterType = "all" | ServiceStatus;

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const ADMIN_SERVICES_URL = API_URL.endsWith("/api")
  ? `${API_URL}/admin/services`
  : `${API_URL}/api/admin/services`;

const ADMIN_USERS_URL = API_URL.endsWith("/api")
  ? `${API_URL}/admin/users`
  : `${API_URL}/api/admin/users`;

const ADMIN_TRANSACTIONS_URL = API_URL.endsWith("/api")
  ? `${API_URL}/admin/transactions`
  : `${API_URL}/api/admin/transactions`;

async function getAdminToken(): Promise<string> {
  const tokenResponse = await fetch("/api/auth/token");

  if (!tokenResponse.ok) {
    throw new Error("Failed to retrieve admin token.");
  }

  const tokenData = await tokenResponse.json();

  if (!tokenData.token) {
    throw new Error("Please sign in again to continue.");
  }

  return tokenData.token;
}

async function requestAdminServices(): Promise<AdminService[]> {
  const token = await getAdminToken();

  const response = await fetch(ADMIN_SERVICES_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to load services.");
  }

  return result.data ?? [];
}

async function requestAdminUsers(): Promise<AdminUser[]> {
  const token = await getAdminToken();

  const response = await fetch(ADMIN_USERS_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to load users.");
  }

  return result.data ?? [];
}

async function requestAdminTransactions(): Promise<AdminTransaction[]> {
  const token = await getAdminToken();

  const response = await fetch(ADMIN_TRANSACTIONS_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to load transactions.");
  }

  return result.data ?? [];
}

function formatTransactionAmount(amount: number, currency: string): string {
  const normalizedCurrency = (currency || "bdt").toUpperCase();
  const formatted = (amount / 100).toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  if (normalizedCurrency === "BDT") {
    return `৳${formatted}`;
  }

  return `${normalizedCurrency} ${formatted}`;
}

export default function AdminDashboardPage() {
  const [services, setServices] = useState<AdminService[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);

  const [filter, setFilter] = useState<FilterType>("all");
  const [userFilter, setUserFilter] = useState<UserFilter>("all");

  const [loading, setLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(true);
  const [transactionsLoading, setTransactionsLoading] = useState(true);

  const [processingId, setProcessingId] = useState<string | null>(null);
  const [processingUserId, setProcessingUserId] = useState<string | null>(
    null,
  );

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    requestAdminServices()
      .then((data) => {
        if (isMounted) {
          setServices(data);
        }
      })
      .catch((err: unknown) => {
        if (isMounted) {
          setError(
            err instanceof Error ? err.message : "Failed to load services.",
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

  useEffect(() => {
    let isMounted = true;

    requestAdminUsers()
      .then((data) => {
        if (isMounted) {
          setUsers(data);
        }
      })
      .catch((err: unknown) => {
        if (isMounted) {
          setError(
            err instanceof Error ? err.message : "Failed to load users.",
          );
        }
      })
      .finally(() => {
        if (isMounted) {
          setUsersLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    requestAdminTransactions()
      .then((data) => {
        if (isMounted) {
          setTransactions(data);
        }
      })
      .catch((err: unknown) => {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load transactions.",
          );
        }
      })
      .finally(() => {
        if (isMounted) {
          setTransactionsLoading(false);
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

  async function handleRefreshUsers() {
    try {
      setUsersLoading(true);
      setError("");

      const data = await requestAdminUsers();
      setUsers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setUsersLoading(false);
    }
  }

  async function handleRefreshTransactions() {
    try {
      setTransactionsLoading(true);
      setError("");

      const data = await requestAdminTransactions();
      setTransactions(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setTransactionsLoading(false);
    }
  }

  const statistics = useMemo(
    () => ({
      total: services.length,
      pending: services.filter((item) => item.status === "pending").length,
      approved: services.filter((item) => item.status === "approved").length,
      rejected: services.filter((item) => item.status === "rejected").length,
    }),
    [services],
  );

  const userStatistics = useMemo(
    () => ({
      total: users.length,
      customers: users.filter((user) => user.role === "customer").length,
      vendors: users.filter((user) => user.role === "vendor").length,
      blocked: users.filter((user) => user.isBlocked).length,
    }),
    [users],
  );

  const transactionStatistics = useMemo(() => {
    const paidTransactions = transactions.filter(
      (txn) => txn.status.toLowerCase() === "paid",
    );
    const totalRevenue = paidTransactions.reduce(
      (sum, txn) => sum + (txn.amount || 0),
      0,
    );

    return {
      count: transactions.length,
      paidCount: paidTransactions.length,
      totalRevenue,
    };
  }, [transactions]);

  const filteredServices = services.filter(
    (service) => filter === "all" || service.status === filter,
  );

  const filteredUsers = users.filter(
    (user) => userFilter === "all" || user.role === userFilter,
  );

  async function reviewService(
    serviceId: string,
    action: "approve" | "reject",
  ) {
    try {
      setProcessingId(serviceId);
      setError("");
      setMessage("");

      const token = await getAdminToken();

      const response = await fetch(
        `${ADMIN_SERVICES_URL}/${serviceId}/${action}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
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
                isActive: action === "approve",
              }
            : service,
        ),
      );

      setMessage(result.message || `Service ${action}d successfully.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setProcessingId(null);
    }
  }

  async function toggleUserBlock(user: AdminUser) {
    const nextBlockedStatus = !user.isBlocked;

    const action = nextBlockedStatus ? "block" : "unblock";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${user.name}'s account?`,
    );

    if (!confirmed) return;

    try {
      setProcessingUserId(user.id);
      setError("");
      setMessage("");

      const token = await getAdminToken();

      const response = await fetch(`${ADMIN_USERS_URL}/${user.id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          isBlocked: nextBlockedStatus,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || `Unable to ${action} user.`);
      }

      setUsers((previous) =>
        previous.map((item) =>
          item.id === user.id ? { ...item, isBlocked: nextBlockedStatus } : item,
        ),
      );

      setMessage(result.message || `User ${action}ed successfully.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setProcessingUserId(null);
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
              Monitor and manage wedding services, platform users, and
              subscriptions.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => void handleRefresh()}
              disabled={loading}
              className="rounded-lg border border-[#E8DFD3] bg-white px-4 py-2.5 text-sm font-medium text-[#713D4B] hover:bg-[#F5EFE8] disabled:opacity-50"
            >
              Refresh Services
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

        {/* Service Statistics */}
        <section id="overview" className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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

        {/* Service Management */}
        <section id="services" className="mb-10 overflow-hidden rounded-xl border border-[#E8DFD3] bg-white shadow-sm">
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
                ),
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

        {/* User Statistics */}
        <section className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Total Users",
              value: userStatistics.total,
              color: "text-[#713D4B]",
            },
            {
              label: "Customers",
              value: userStatistics.customers,
              color: "text-blue-700",
            },
            {
              label: "Vendors",
              value: userStatistics.vendors,
              color: "text-green-700",
            },
            {
              label: "Blocked Accounts",
              value: userStatistics.blocked,
              color: "text-red-600",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-[#E8DFD3] bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className={`mt-3 text-3xl font-semibold ${stat.color}`}>
                {usersLoading ? "..." : stat.value}
              </p>
            </div>
          ))}
        </section>

        {/* User Management */}
        <section id="users" className="mb-10 overflow-hidden rounded-xl border border-[#E8DFD3] bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E8DFD3] p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-serif text-2xl text-[#713D4B]">
                Manage Users
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                View customer and vendor accounts and manage account access.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-wrap gap-2">
                {(["all", "customer", "vendor"] as UserFilter[]).map(
                  (item) => (
                    <button
                      key={item}
                      onClick={() => setUserFilter(item)}
                      className={`rounded-full px-3 py-2 text-xs font-semibold capitalize transition ${
                        userFilter === item
                          ? "bg-[#713D4B] text-white"
                          : "bg-[#F5F0E9] text-gray-600 hover:bg-[#EDE3D9]"
                      }`}
                    >
                      {item === "all" ? "All Users" : item}
                    </button>
                  ),
                )}
              </div>

              <button
                onClick={() => void handleRefreshUsers()}
                disabled={usersLoading}
                className="rounded-lg border border-[#E8DFD3] px-4 py-2 text-xs font-semibold text-[#713D4B] hover:bg-[#F5F0E9] disabled:opacity-50"
              >
                {usersLoading ? "Loading..." : "Refresh Users"}
              </button>
            </div>
          </div>

          {usersLoading ? (
            <div className="p-12 text-center text-sm text-gray-500">
              Loading users...
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="p-12 text-center">
              <p className="font-medium text-[#713D4B]">No users found</p>
              <p className="mt-2 text-sm text-gray-500">
                There are no accounts in this category.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-[#FAF8F4] text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-4">User</th>
                    <th className="px-5 py-4">Email</th>
                    <th className="px-5 py-4">Role</th>
                    <th className="px-5 py-4">Account Status</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#F0EAE2]">
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-[#FDFBF8]">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {user.image ? (
                            <Image
                              src={user.image}
                              alt=""
                              width={40}
                              height={40}
                              unoptimized
                              className="h-10 w-10 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F0E7E0] font-semibold text-[#713D4B]">
                              {user.name?.charAt(0)?.toUpperCase() || "U"}
                            </div>
                          )}

                          <span className="font-semibold text-[#713D4B]">
                            {user.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-gray-600">{user.email}</td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                            user.role === "vendor"
                              ? "bg-purple-50 text-purple-700"
                              : "bg-blue-50 text-blue-700"
                          }`}
                        >
                          {user.role}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            user.isBlocked
                              ? "bg-red-50 text-red-700"
                              : "bg-green-50 text-green-700"
                          }`}
                        >
                          {user.isBlocked ? "Blocked" : "Active"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <button
                          onClick={() => void toggleUserBlock(user)}
                          disabled={processingUserId === user.id}
                          className={`rounded-md px-3 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 ${
                            user.isBlocked
                              ? "bg-green-600 hover:bg-green-700"
                              : "bg-red-600 hover:bg-red-700"
                          }`}
                        >
                          {processingUserId === user.id
                            ? "Processing..."
                            : user.isBlocked
                              ? "Unblock"
                              : "Block"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Transaction Statistics */}
        <section className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[#E8DFD3] bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total Transactions</p>
            <p className="mt-3 text-3xl font-semibold text-[#713D4B]">
              {transactionsLoading ? "..." : transactionStatistics.count}
            </p>
          </div>

          <div className="rounded-xl border border-[#E8DFD3] bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Paid Subscriptions</p>
            <p className="mt-3 text-3xl font-semibold text-green-700">
              {transactionsLoading ? "..." : transactionStatistics.paidCount}
            </p>
          </div>

          <div className="rounded-xl border border-[#E8DFD3] bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Recorded Revenue</p>
            <p className="mt-3 text-3xl font-semibold text-[#713D4B]">
              {transactionsLoading
                ? "..."
                : formatTransactionAmount(
                    transactionStatistics.totalRevenue,
                    transactions[0]?.currency || "bdt",
                  )}
            </p>
          </div>
        </section>

        {/* Subscription Transactions */}
        <section id="transactions" className="overflow-hidden rounded-xl border border-[#E8DFD3] bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E8DFD3] p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-serif text-2xl text-[#713D4B]">
                Subscription Transactions
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Stripe checkout payments recorded from webhook events.
              </p>
            </div>

            <button
              onClick={() => void handleRefreshTransactions()}
              disabled={transactionsLoading}
              className="rounded-lg border border-[#E8DFD3] px-4 py-2 text-xs font-semibold text-[#713D4B] hover:bg-[#F5F0E9] disabled:opacity-50"
            >
              {transactionsLoading ? "Loading..." : "Refresh Transactions"}
            </button>
          </div>

          {transactionsLoading ? (
            <div className="p-12 text-center text-sm text-gray-500">
              Loading transactions...
            </div>
          ) : transactions.length === 0 ? (
            <div className="p-12 text-center">
              <p className="font-medium text-[#713D4B]">No transactions yet</p>
              <p className="mt-2 text-sm text-gray-500">
                Completed vendor Premium payments will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-[#FAF8F4] text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Stripe Session</th>
                    <th className="px-5 py-4">Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#F0EAE2]">
                  {transactions.map((txn) => (
                    <tr key={txn.id} className="hover:bg-[#FDFBF8]">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#713D4B]">
                          {txn.customerEmail || "Vendor Account"}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          User ID: {txn.userId}
                        </p>
                      </td>

                      <td className="px-5 py-4 font-medium text-gray-700">
                        {formatTransactionAmount(txn.amount, txn.currency)}
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold capitalize text-green-700">
                          {txn.status}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-xs text-gray-600">
                        <p className="font-mono">{txn.stripeCheckoutSessionId}</p>
                        {txn.stripeSubscriptionId && (
                          <p className="mt-1 font-mono text-gray-400">
                            Sub: {txn.stripeSubscriptionId}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {txn.createdAt
                          ? new Date(txn.createdAt).toLocaleDateString()
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <p className="mt-6 text-center text-xs text-gray-400">
          WedPlan Admin Panel · Service, user, and subscription management
        </p>
      </div>
    </main>
  );
}