"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Menu,
  Moon,
  Sun,
  X,
  LogOut,
  UserCircle,
  ChevronDown,
  LayoutDashboard,
  Settings,
} from "lucide-react";
import { useState } from "react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { authClient } from "@/lib/auth-client";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const { theme, toggleTheme } = useTheme();
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();

  const user = session?.user;
  const role = user?.role;

  const dashboardHref =
    role === "admin"
      ? "/admin/dashboard"
      : role === "vendor"
        ? "/vendor/dashboard"
        : "/dashboard";

  const closeMenu = () => {
    setIsOpen(false);
    setIsProfileOpen(false);
  };

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      closeMenu();

      await authClient.signOut();

      setIsProfileOpen(false);
      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      setIsLoggingOut(false);
    }
  };

  const displayName = user?.name || user?.email || "My Account";
  const profileImage = user?.image;

  const themeButton = (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
      title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
      className="flex size-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:bg-accent hover:text-accent-foreground"
    >
      {theme === "light" ? <Moon size={19} /> : <Sun size={19} />}
    </button>
  );

  const logoutButton = (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isLoggingOut}
      className="flex items-center gap-2 text-sm font-semibold text-destructive transition hover:opacity-75 disabled:opacity-50"
    >
      <LogOut size={17} />
      {isLoggingOut ? "Logging out..." : "Logout"}
    </button>
  );

  const profileTrigger = (
    <button
      type="button"
      onClick={() => setIsProfileOpen(!isProfileOpen)}
      aria-expanded={isProfileOpen}
      aria-label="Open profile menu"
      className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-sm font-medium text-foreground transition hover:bg-accent"
    >
      {profileImage ? (
        <Image
          src={profileImage}
          alt={displayName}
          width={32}
          height={32}
          unoptimized
          className="size-8 rounded-full object-cover"
        />
      ) : (
        <UserCircle size={28} />
      )}

      <span className="max-w-28 truncate">{displayName}</span>
      <ChevronDown
        size={16}
        className={`transition-transform ${
          isProfileOpen ? "rotate-180" : ""
        }`}
      />
    </button>
  );

  const profileMenu = (
    <div className="absolute right-0 top-full z-50 mt-3 w-64 rounded-xl border border-border bg-card p-3 shadow-xl">
      <div className="border-b border-border px-3 py-3">
        <p className="truncate text-sm font-semibold text-foreground">
          {displayName}
        </p>
        <p className="mt-1 truncate text-xs text-muted-foreground">
          {user?.email}
        </p>
      </div>

      <div className="flex flex-col gap-1 py-2">
        <Link
          href={dashboardHref}
          onClick={closeMenu}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-foreground transition hover:bg-accent"
        >
          <LayoutDashboard size={17} />
          Dashboard
        </Link>

        <Link
          href="/profile"
          onClick={closeMenu}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-foreground transition hover:bg-accent"
        >
          <Settings size={17} />
          Profile Settings
        </Link>
      </div>

      <div className="border-t border-border px-3 pt-3">
        {logoutButton}
      </div>
    </div>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          onClick={closeMenu}
          aria-label="WedPlan home"
          className="relative block h-14 w-48 shrink-0"
        >
          <Image
            src="/wedplan-logo.png"
            alt="WedPlan - Wedding connection"
            fill
            priority
            sizes="192px"
            className="object-contain object-left"
          />
        </Link>

        {/* Main navigation */}
        <div className="hidden items-center gap-7 md:flex">
          <Link
            href="/"
            className="text-sm font-medium text-foreground transition hover:text-primary"
          >
            Home
          </Link>

          <Link
            href="/services"
            className="text-sm font-medium text-foreground transition hover:text-primary"
          >
            Browse Services
          </Link>
        </div>

        {/* Desktop account navigation */}
        <div className="hidden items-center gap-5 md:flex">
          {themeButton}

          {!isPending &&
            (user ? (
              <div className="relative">
                {profileTrigger}
                {isProfileOpen && profileMenu}
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-semibold text-foreground transition hover:text-primary"
                >
                  Sign In
                </Link>

                <Link
                  href="/register"
                  className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
                >
                  Sign Up
                </Link>
              </>
            ))}
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 md:hidden">
          {themeButton}

          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isOpen}
            className="flex size-10 items-center justify-center rounded-full text-foreground transition hover:bg-accent"
          >
            {isOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </nav>

      {/* Mobile navigation */}
      {isOpen && (
        <div className="border-t border-border bg-background px-5 py-5 md:hidden">
          <div className="flex flex-col gap-5">
            <Link
              href="/"
              onClick={closeMenu}
              className="text-sm font-medium text-foreground"
            >
              Home
            </Link>

            <Link
              href="/services"
              onClick={closeMenu}
              className="text-sm font-medium text-foreground"
            >
              Browse Services
            </Link>

            {!isPending && (
              <div className="border-t border-border pt-4">
                {user ? (
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-3">
                      {profileImage ? (
                        <Image
                          src={profileImage}
                          alt={displayName}
                          width={40}
                          height={40}
                          unoptimized
                          className="size-10 rounded-full object-cover"
                        />
                      ) : (
                        <UserCircle size={36} />
                      )}

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {displayName}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>

                    <Link
                      href={dashboardHref}
                      onClick={closeMenu}
                      className="flex items-center gap-2 text-sm font-medium text-foreground"
                    >
                      <LayoutDashboard size={17} />
                      Dashboard
                    </Link>

                    <Link
                      href="/profile"
                      onClick={closeMenu}
                      className="flex items-center gap-2 text-sm font-medium text-foreground"
                    >
                      <Settings size={17} />
                      Profile Settings
                    </Link>

                    {logoutButton}
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    <Link
                      href="/login"
                      onClick={closeMenu}
                      className="text-sm font-medium text-foreground"
                    >
                      Sign In
                    </Link>

                    <Link
                      href="/register"
                      onClick={closeMenu}
                      className="rounded-full bg-primary px-5 py-3 text-center text-sm font-semibold text-primary-foreground"
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}