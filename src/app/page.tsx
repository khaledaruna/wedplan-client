
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Flower2,
  Heart,
  MapPin,
  Music,
  Sparkles,
  Utensils,
} from "lucide-react";

const categories = [
  {
    name: "Photography",
    description: "Capture every beautiful moment",
    icon: Camera,
  },
  {
    name: "Wedding Venues",
    description: "Find your perfect celebration space",
    icon: Heart,
  },
  {
    name: "Decoration",
    description: "Create a magical atmosphere",
    icon: Flower2,
  },
  {
    name: "Catering",
    description: "Delight guests with every bite",
    icon: Utensils,
  },
  {
    name: "Music & Entertainment",
    description: "Make your celebration unforgettable",
    icon: Music,
  },
  {
    name: "Wedding Styling",
    description: "Look and feel your best",
    icon: Sparkles,
  },
];

const featuredServices = [
  {
    name: "Elegant Wedding Photography",
    category: "Photography & Videography",
    location: "Dhaka, Bangladesh",
    price: "৳25,000",
    image:
      "https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=900&q=85",
  },
  {
    name: "Dream Garden Wedding Venue",
    category: "Wedding Venues",
    location: "Gazipur, Bangladesh",
    price: "৳80,000",
    image:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=900&q=85",
  },
  {
    name: "Blush & Bloom Decorations",
    category: "Decoration & Florist",
    location: "Dhaka, Bangladesh",
    price: "৳35,000",
    image:
      "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=900&q=85",
  },
];

const steps = [
  {
    number: "01",
    title: "Discover",
    description:
      "Explore wedding professionals, venues, and services that match your vision.",
  },
  {
    number: "02",
    title: "Connect",
    description:
      "Compare your options and send booking requests directly to vendors.",
  },
  {
    number: "03",
    title: "Celebrate",
    description:
      "Bring your wedding plans together and enjoy your special day.",
  },
];

export default function Home() {
  return (
    <main className="flex-1 bg-[#FAF8F4]">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-[#E9E0D9] bg-[#FAF8F4]/95 backdrop-blur-md">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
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
            <Link
              href="#categories"
              className="text-sm text-[#62595A] transition hover:text-[#713D4B]"
            >
              Categories
            </Link>
            <Link
              href="#featured"
              className="text-sm text-[#62595A] transition hover:text-[#713D4B]"
            >
              Explore Services
            </Link>
            <Link
              href="#how-it-works"
              className="text-sm text-[#62595A] transition hover:text-[#713D4B]"
            >
              How It Works
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden text-sm font-medium text-[#713D4B] sm:inline-block"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="rounded-full bg-[#713D4B] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#572d39]"
            >
              Get Started
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="relative flex min-h-[620px] items-center bg-cover bg-center"
          style={{
            backgroundImage:
              "linear-gradient(90deg, rgba(35,25,28,0.76) 0%, rgba(35,25,28,0.48) 48%, rgba(35,25,28,0.08) 100%), url('https://images.unsplash.com/photo-1519741497674-611481863552?w=2000&q=90')",
          }}
        >
          <div className="mx-auto w-full max-w-7xl px-5 py-24 lg:px-8">
            <div className="max-w-2xl text-white">
              <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-4 py-2 text-xs tracking-[0.2em] uppercase backdrop-blur-sm">
                <Sparkles size={14} />
                Your love story, beautifully planned
              </span>

              <h1 className="font-[family-name:var(--font-cormorant)] text-6xl leading-[1.05] font-medium sm:text-7xl lg:text-8xl">
                Every detail.
                <br />
                Every moment.
                <br />
                <span className="italic text-[#E6CDAA]">
                  Simply magical.
                </span>
              </h1>

              <p className="mt-7 max-w-lg text-base leading-8 text-white/85 sm:text-lg">
                Discover trusted wedding professionals and find everything
                you need to create a celebration that feels truly yours.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link
                  href="#featured"
                  className="inline-flex items-center gap-2 rounded-full bg-[#C5A477] px-7 py-4 text-sm font-semibold text-[#30282A] transition hover:bg-[#D6B98F]"
                >
                  Explore Services
                  <ArrowRight size={17} />
                </Link>

                <Link
                  href="#how-it-works"
                  className="rounded-full border border-white/60 px-7 py-4 text-sm font-medium text-white transition hover:bg-white/10"
                >
                  How It Works
                </Link>
              </div>
            </div>
          </div>

          <div className="absolute right-8 bottom-8 hidden items-center gap-3 text-white/80 lg:flex">
            <span className="h-px w-12 bg-white/70" />
            <span className="text-xs tracking-[0.2em] uppercase">
              Made for your forever
            </span>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.25em] text-[#A77C83] uppercase">
            Find everything in one place
          </p>
          <h2 className="mt-4 font-[family-name:var(--font-cormorant)] text-5xl font-medium text-[#30282A] sm:text-6xl">
            Explore Wedding Services
          </h2>
          <p className="mt-4 leading-7 text-[#777071]">
            From the first flower to the final dance, discover the people who
            will make your day unforgettable.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <Link
                href="/services"
                key={category.name}
                className="group flex items-center gap-5 rounded-2xl border border-[#E9E0D9] bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-[#C5A477] hover:shadow-lg hover:shadow-[#713D4B]/5"
              >
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[#F5EFEB] text-[#713D4B] transition group-hover:bg-[#713D4B] group-hover:text-white">
                  <Icon size={23} strokeWidth={1.6} />
                </span>
                <span>
                  <span className="block font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#30282A]">
                    {category.name}
                  </span>
                  <span className="mt-1 block text-sm text-[#777071]">
                    {category.description}
                  </span>
                </span>
                <ArrowRight
                  size={17}
                  className="ml-auto shrink-0 text-[#B49A8C] transition group-hover:translate-x-1"
                />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Services */}
      <section id="featured" className="bg-[#F1ECE7] py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.25em] text-[#A77C83] uppercase">
                Handpicked inspiration
              </p>
              <h2 className="mt-3 font-[family-name:var(--font-cormorant)] text-5xl font-medium text-[#30282A] sm:text-6xl">
                Featured Services
              </h2>
              <p className="mt-3 text-[#777071]">
                Discover some of the services for your special day.
              </p>
            </div>

            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#713D4B] transition hover:gap-3"
            >
              View All Services <ArrowRight size={17} />
            </Link>
          </div>

          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((service) => (
              <article
                key={service.name}
                className="group overflow-hidden rounded-2xl bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div
                  className="relative h-64 bg-cover bg-center transition duration-500 group-hover:scale-[1.02]"
                  style={{ backgroundImage: `url('${service.image}')` }}
                >
                  <span className="absolute top-4 left-4 rounded-full bg-white/90 px-4 py-2 text-xs font-semibold text-[#713D4B]">
                    {service.category}
                  </span>
                </div>

                <div className="p-6">
                  <h3 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#30282A]">
                    {service.name}
                  </h3>

                  <p className="mt-3 flex items-center gap-2 text-sm text-[#777071]">
                    <MapPin size={15} />
                    {service.location}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-[#EEE7E1] pt-5">
                    <div>
                      <span className="block text-xs text-[#999092]">
                        Starting from
                      </span>
                      <span className="mt-1 block text-lg font-semibold text-[#713D4B]">
                        {service.price}
                      </span>
                    </div>
                    <Link
                      href="/services"
                      className="rounded-full border border-[#713D4B] px-5 py-2.5 text-sm font-medium text-[#713D4B] transition hover:bg-[#713D4B] hover:text-white"
                    >
                      Explore
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <p className="mt-7 text-center text-xs leading-6 text-[#8A8080]">
            Sample design content only. Live services, prices, and vendor
            details will come from the WedPlan database.
          </p>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.25em] text-[#A77C83] uppercase">
            Your journey starts here
          </p>
          <h2 className="mt-4 font-[family-name:var(--font-cormorant)] text-5xl font-medium text-[#30282A] sm:text-6xl">
            Planning Made Beautifully Simple
          </h2>
        </div>

        <div className="grid gap-10 md:grid-cols-3">
          {steps.map((step) => (
            <div key={step.number} className="text-center">
              <span className="mx-auto flex size-16 items-center justify-center rounded-full border border-[#C5A477] font-[family-name:var(--font-cormorant)] text-2xl text-[#713D4B]">
                {step.number}
              </span>
              <h3 className="mt-6 font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-[#30282A]">
                {step.title}
              </h3>
              <p className="mx-auto mt-3 max-w-xs text-sm leading-7 text-[#777071]">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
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
            <Link href="/" className="transition hover:text-[#E6CDAA]">
              Home
            </Link>
            <Link href="/services" className="transition hover:text-[#E6CDAA]">
              Services
            </Link>
            <Link href="/login" className="transition hover:text-[#E6CDAA]">
              Login
            </Link>
            <Link href="/register" className="transition hover:text-[#E6CDAA]">
              Register
            </Link>
          </div>
        </div>

        <div className="border-t border-white/10 px-5 py-5 text-center text-xs text-white/50">
          © 2026 WedPlan. All rights reserved.
        </div>
      </footer>
    </main>
  );
}

