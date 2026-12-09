"use client";

import Link from "next/link";
import { Heart, Menu, X } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const closeMenu = () => setIsOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#E9E0D9] bg-[#FAF8F4]/95 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
        <Link href="/" onClick={closeMenu} className="flex items-center gap-2">
          <span className="flex size-10 items-center justify-center rounded-full bg-[#713D4B] text-white">
            <Heart size={19} />
          </span>
          <span className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold tracking-wide text-[#713D4B]">
            WedPlan
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <Link href="/" className="text-sm font-medium text-[#713D4B]">
            Home
          </Link>
          <Link href="/#categories" className="text-sm text-[#62595A] hover:text-[#713D4B]">
            Categories
          </Link>
          <Link href="/services" className="text-sm text-[#62595A] hover:text-[#713D4B]">
            Explore Services
          </Link>
          <Link href="/#how-it-works" className="text-sm text-[#62595A] hover:text-[#713D4B]">
            How It Works
          </Link>
        </div>

        <div className="hidden items-center gap-5 md:flex">
          <Link href="/login" className="text-sm font-medium text-[#713D4B]">
            Log in
          </Link>
          <Link
            href="/register"
            className="rounded-full bg-[#713D4B] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#572D39]"
          >
            Get Started
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isOpen}
          className="rounded-lg p-2 text-[#713D4B] hover:bg-[#F0E9E5] md:hidden"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {isOpen && (
        <div className="border-t border-[#E9E0D9] bg-[#FAF8F4] px-5 py-5 md:hidden">
          <div className="flex flex-col gap-5">
            <Link href="/" onClick={closeMenu} className="text-sm text-[#713D4B]">
              Home
            </Link>
            <Link href="/#categories" onClick={closeMenu} className="text-sm text-[#62595A]">
              Categories
            </Link>
            <Link href="/services" onClick={closeMenu} className="text-sm text-[#62595A]">
              Explore Services
            </Link>
            <Link href="/#how-it-works" onClick={closeMenu} className="text-sm text-[#62595A]">
              How It Works
            </Link>
            <hr className="border-[#E9E0D9]" />
            <Link href="/login" onClick={closeMenu} className="text-sm text-[#713D4B]">
              Log in
            </Link>
            <Link
              href="/register"
              onClick={closeMenu}
              className="rounded-full bg-[#713D4B] px-5 py-3 text-center text-sm font-medium text-white"
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}