"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, Moon, Sun, X, LogOut, UserCircle } from "lucide-react";
import { useState } from "react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { authClient } from "@/lib/auth-client";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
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

  const closeMenu = () => setIsOpen(false);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      closeMenu();

      await authClient.signOut();

      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      setIsLoggingOut(false);
    }
  };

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

          {!isPending && (
            <>
              {user ? (
                <>
                  <Link
                    href={dashboardHref}
                    className="text-sm font-semibold text-foreground transition hover:text-primary"
                  >
                    Dashboard
                  </Link>

                  <Link
                    href="/profile"
                    className="flex items-center gap-1.5 text-sm font-medium text-foreground transition hover:text-primary"
                  >
                    <UserCircle size={17} />
                    Profile
                  </Link>

                  {logoutButton}
                </>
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
              )}
            </>
          )}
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
              <>
                <div className="border-t border-border pt-4">
                  {user ? (
                    <div className="flex flex-col gap-5">
                      <Link
                        href={dashboardHref}
                        onClick={closeMenu}
                        className="text-sm font-medium text-foreground"
                      >
                        Dashboard
                      </Link>

                      <Link
                        href="/profile"
                        onClick={closeMenu}
                        className="flex items-center gap-2 text-sm font-medium text-foreground"
                      >
                        <UserCircle size={17} />
                        Profile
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
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}