"use client";

import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import Image from "next/image";
import { authClient } from "@/lib/auth-client";

interface UserProfile {
  name: string;
  email: string;
  image?: string | null;
  role: "customer" | "vendor" | "admin";
  createdAt?: string;
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [linkingGoogle, setLinkingGoogle] = useState(false);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const { data: tokenData, error: tokenError } =
          await authClient.token();

        if (tokenError || !tokenData?.token) {
          throw new Error(
            tokenError?.message || "Please log in to view your profile."
          );
        }

        const response = await fetch(`${API_BASE}/api/profile/me`, {
          headers: {
            Authorization: `Bearer ${tokenData.token}`,
          },
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load profile.");
        }

        setProfile(result.data);
        setName(result.data.name || "");
        setImage(result.data.image || "");
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, []);

  async function handleLinkGoogle() {
    setLinkingGoogle(true);

    try {
      const result = await authClient.linkSocial({
        provider: "google",
        callbackURL: "/auth/callback",
      });

      if (result.error) {
        throw new Error(
          result.error.message || "Failed to connect Google account."
        );
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to connect Google account."
      );
      setLinkingGoogle(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (name.trim().length < 2) {
      toast.error("Name must contain at least 2 characters.");
      return;
    }

    setSaving(true);

    try {
      const { data: tokenData, error: tokenError } =
        await authClient.token();

      if (tokenError || !tokenData?.token) {
        throw new Error(
          tokenError?.message ||
            "Your session has expired. Please log in again."
        );
      }

      const response = await fetch(`${API_BASE}/api/profile/me`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokenData.token}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          image: image.trim() || null,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to update profile.");
      }

      setProfile(result.data);
      setName(result.data.name || "");
      setImage(result.data.image || "");

      toast.success("Profile updated successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#FAF8F4] px-6 py-20">
        <p className="text-center text-[#713D4B]">
          Loading your profile...
        </p>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="min-h-screen bg-[#FAF8F4] px-6 py-20">
        <p className="text-center text-red-600">
          Unable to load your profile. Please log in and try again.
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF8F4] px-6 py-16">
      <div className="mx-auto max-w-3xl">
        <div className="mb-10 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-[#C5A477]">
            Account Settings
          </p>

          <h1 className="font-serif text-4xl text-[#713D4B] md:text-5xl">
            My Profile
          </h1>

          <p className="mt-3 text-gray-600">
            Manage your personal information.
          </p>
        </div>

        <section className="rounded-2xl border border-[#E9E1D7] bg-white p-6 shadow-sm md:p-10">
          <div className="mb-8 flex flex-col items-center">
            {profile.image ? (
              <Image
                src={profile.image}
                alt="Profile"
                width={96}
                height={96}
                unoptimized
                className="h-24 w-24 rounded-full border-4 border-[#F3EDE5] object-cover"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#713D4B] text-3xl font-semibold text-white">
                {profile.name?.charAt(0).toUpperCase() || "U"}
              </div>
            )}

            <h2 className="mt-4 text-xl font-semibold text-gray-800">
              {profile.name}
            </h2>

            <span className="mt-2 rounded-full bg-[#F3EDE5] px-4 py-1 text-sm capitalize text-[#713D4B]">
              {profile.role}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Full Name
              </label>

              <input
                id="name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                minLength={2}
                maxLength={80}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-[#713D4B] focus:ring-2 focus:ring-[#713D4B]/10"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                value={profile.email}
                disabled
                className="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-100 px-4 py-3 text-gray-500"
              />

              <p className="mt-1 text-xs text-gray-500">
                Your email address cannot be changed here.
              </p>
            </div>

            <div>
              <label
                htmlFor="image"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Profile Image URL
              </label>

              <input
                id="image"
                type="url"
                value={image}
                onChange={(event) => setImage(event.target.value)}
                placeholder="https://example.com/profile.jpg"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-[#713D4B] focus:ring-2 focus:ring-[#713D4B]/10"
              />

              <p className="mt-1 text-xs text-gray-500">
                Enter a public image URL. Leave empty to remove your image.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Account Role
              </label>

              <input
                value={profile.role}
                disabled
                className="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-100 px-4 py-3 capitalize text-gray-500"
              />
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={handleLinkGoogle}
                disabled={linkingGoogle || saving}
                className="w-full rounded-lg border border-[#713D4B] px-6 py-3 font-semibold text-[#713D4B] transition hover:bg-[#713D4B] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {linkingGoogle
                  ? "Connecting Google Account..."
                  : "Connect Google Account"}
              </button>

              <button
                type="submit"
                disabled={saving || linkingGoogle}
                className="w-full rounded-lg bg-[#713D4B] px-6 py-3 font-semibold text-white transition hover:bg-[#5D303D] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Saving Changes..." : "Save Changes"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}