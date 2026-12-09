
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-[#30282A] text-white">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-5 py-12 md:flex-row md:items-center lg:px-8">
        <div>
          <Link
            href="/"
            className="font-[family-name:var(--font-cormorant)] text-4xl font-semibold"
          >
            WedPlan<span className="text-[#C5A477]">.</span>
          </Link>

          <p className="mt-3 max-w-sm text-sm leading-6 text-white/65">
            Bringing your wedding vision to life, one beautiful detail at a
            time.
          </p>
        </div>

        <div className="flex flex-wrap gap-6 text-sm text-white/75">
          <Link href="/" className="hover:text-[#E6CDAA]">Home</Link>
          <Link href="/services" className="hover:text-[#E6CDAA]">Services</Link>
          <Link href="/login" className="hover:text-[#E6CDAA]">Login</Link>
          <Link href="/register" className="hover:text-[#E6CDAA]">Register</Link>
        </div>
      </div>

      <div className="border-t border-white/10 px-5 py-5 text-center text-xs text-white/50">
        © 2026 WedPlan. All rights reserved.
      </div>
    </footer>
  );
}
