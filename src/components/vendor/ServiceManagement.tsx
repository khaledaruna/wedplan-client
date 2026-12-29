
"use client";

import { useState } from "react";

interface VendorService {
  _id: string;
  serviceName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  status: "pending" | "approved" | "rejected";
  isActive: boolean;
  images?: string[];
}

interface ServiceManagementProps {
  services: VendorService[];
  onRefresh: () => Promise<void>;
}

interface ServiceFormData {
  serviceName: string;
  category: string;
  description: string;
  price: string;
  location: string;
  images: string;
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const API_BASE = API_URL.endsWith("/api")
  ? API_URL
  : `${API_URL}/api`;

const emptyForm: ServiceFormData = {
  serviceName: "",
  category: "",
  description: "",
  price: "",
  location: "",
  images: "",
};

export default function ServiceManagement({
  services,
  onRefresh,
}: ServiceManagementProps) {
  const [form, setForm] = useState<ServiceFormData>(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const openCreateForm = () => {
    setEditingId("");
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (service: VendorService) => {
    setEditingId(service._id);
    setForm({
      serviceName: service.serviceName,
      category: service.category,
      description: service.description,
      price: String(service.price),
      location: service.location,
      images: service.images?.join(", ") || "",
    });
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId("");
    setForm(emptyForm);
    setError("");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const price = Number(form.price);

    if (!Number.isFinite(price) || price <= 0) {
      setError("Please enter a valid service price.");
      return;
    }

    const images = form.images
      .split(",")
      .map((url) => url.trim())
      .filter(Boolean);

    if (images.some((url) => !/^https?:\/\/\S+$/i.test(url))) {
      setError("Please enter valid image URLs separated by commas.");
      return;
    }

    try {
      setLoading(true);

      const tokenResponse = await fetch("/api/auth/token");

      if (!tokenResponse.ok) {
        throw new Error("Unable to retrieve your authentication token.");
      }

      const tokenData = await tokenResponse.json();

      if (!tokenData.token) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const payload = {
        serviceName: form.serviceName.trim(),
        category: form.category.trim(),
        description: form.description.trim(),
        price,
        location: form.location.trim(),
        images,
      };

      const response = await fetch(
        editingId
          ? `${API_BASE}/services/${editingId}`
          : `${API_BASE}/services`,
        {
          method: editingId ? "PATCH" : "POST",
          headers: {
            Authorization: `Bearer ${tokenData.token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save your service.");
      }

      setSuccess(
        editingId
          ? "Service updated. It has been submitted for admin approval."
          : "Service created successfully and submitted for admin approval.",
      );

      closeForm();
      await onRefresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (serviceId: string) => {
    setError("");
    setSuccess("");

    try {
      setLoading(true);

      const tokenResponse = await fetch("/api/auth/token");

      if (!tokenResponse.ok) {
        throw new Error("Unable to retrieve your authentication token.");
      }

      const tokenData = await tokenResponse.json();

      if (!tokenData.token) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const response = await fetch(
        `${API_BASE}/services/${serviceId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${tokenData.token}`,
          },
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete service.");
      }

      setDeletingId("");
      setSuccess("Service deleted successfully.");
      await onRefresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete service.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="services" className="mt-12">
      <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-serif text-2xl text-[#713D4B]">
            My Services
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Create and manage your wedding services.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          disabled={loading}
          className="rounded-lg bg-[#713D4B] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#592F3B] disabled:opacity-50"
        >
          + Add New Service
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800"
        >
          {success}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 space-y-5 rounded-xl border border-[#E8DFD3] bg-white p-6 shadow-sm"
        >
          <h3 className="font-serif text-xl text-[#713D4B]">
            {editingId ? "Edit Service" : "Create New Service"}
          </h3>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Service Name
              </label>
              <input
                required
                maxLength={100}
                value={form.serviceName}
                onChange={(e) =>
                  setForm({ ...form, serviceName: e.target.value })
                }
                placeholder="e.g. Wedding Photography"
                className="w-full rounded-lg border border-[#D8C8B8] px-4 py-3 text-sm outline-none focus:border-[#713D4B]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Category
              </label>
              <input
                required
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
                placeholder="e.g. Photography & Videography"
                className="w-full rounded-lg border border-[#D8C8B8] px-4 py-3 text-sm outline-none focus:border-[#713D4B]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Price (BDT)
              </label>
              <input
                required
                type="number"
                min="1"
                step="1"
                value={form.price}
                onChange={(e) =>
                  setForm({ ...form, price: e.target.value })
                }
                placeholder="35000"
                className="w-full rounded-lg border border-[#D8C8B8] px-4 py-3 text-sm outline-none focus:border-[#713D4B]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Location
              </label>
              <input
                required
                value={form.location}
                onChange={(e) =>
                  setForm({ ...form, location: e.target.value })
                }
                placeholder="e.g. Dhaka"
                className="w-full rounded-lg border border-[#D8C8B8] px-4 py-3 text-sm outline-none focus:border-[#713D4B]"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Service Description
            </label>
            <textarea
              required
              rows={4}
              maxLength={2000}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Describe your wedding service..."
              className="w-full rounded-lg border border-[#D8C8B8] px-4 py-3 text-sm outline-none focus:border-[#713D4B]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Image URLs (comma separated)
            </label>
            <textarea
              rows={2}
              value={form.images}
              onChange={(e) =>
                setForm({ ...form, images: e.target.value })
              }
              placeholder="https://i.ibb.co/example1.jpg, https://i.ibb.co/example2.jpg"
              className="w-full rounded-lg border border-[#D8C8B8] px-4 py-3 text-sm outline-none focus:border-[#713D4B]"
            />
            <p className="mt-1 text-xs text-gray-500">
              You can leave this empty or enter image URLs separated by commas.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-[#713D4B] px-6 py-3 text-sm font-medium text-white hover:bg-[#592F3B] disabled:opacity-50"
            >
              {loading
                ? "Saving..."
                : editingId
                  ? "Save Changes"
                  : "Create Service"}
            </button>

            <button
              type="button"
              onClick={closeForm}
              disabled={loading}
              className="rounded-lg border border-[#D8C8B8] px-6 py-3 text-sm font-medium text-gray-700 hover:bg-[#FAF8F4]"
            >
              Cancel
            </button>
          </div>

          {editingId && (
            <p className="text-xs text-amber-700">
              Editing a service sends it back to Pending status for admin
              approval.
            </p>
          )}
        </form>
      )}

      {services.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D8C8B8] bg-white p-10 text-center">
          <h3 className="font-serif text-xl text-[#713D4B]">
            No services yet
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            Create your first wedding service to get started.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {services.map((service) => (
            <article
              key={service._id}
              className="rounded-xl border border-[#E8DFD3] bg-white p-6 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-serif text-xl text-[#713D4B]">
                    {service.serviceName}
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {service.category} · {service.location}
                  </p>
                </div>

                <span className="rounded-full bg-[#F5EBDD] px-3 py-1 text-xs font-semibold capitalize text-[#713D4B]">
                  {service.status}
                </span>
              </div>

              <p className="mt-4 font-semibold text-[#713D4B]">
                ৳{service.price.toLocaleString("en-BD")}
              </p>

              <p className="mt-2 text-xs text-gray-500">
                {service.isActive ? "Active" : "Inactive"}
              </p>

              {deletingId === service._id ? (
                <div className="mt-5 rounded-lg bg-red-50 p-4">
                  <p className="text-sm text-red-800">
                    Permanently delete this service?
                  </p>
                  <div className="mt-3 flex gap-3">
                    <button
                      type="button"
                      onClick={() => void handleDelete(service._id)}
                      disabled={loading}
                      className="rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                    >
                      {loading ? "Deleting..." : "Yes, Delete"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingId("")}
                      disabled={loading}
                      className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
                    >
                      Keep Service
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => openEditForm(service)}
                    disabled={loading}
                    className="rounded-lg border border-[#713D4B] px-4 py-2 text-sm font-medium text-[#713D4B] hover:bg-[#FAF8F4] disabled:opacity-50"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeletingId(service._id)}
                    disabled={loading}
                    className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}