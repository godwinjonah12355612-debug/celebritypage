"use client";

import { useState } from "react";
import Link from "next/link";


const programmes = [
  {
    number: "01",
    title: "Children & Orphanage Support",
    description:
      "Support safe, caring environments and essential needs for children facing difficult circumstances.",
    icon: "♡",
  },
  {
    number: "02",
    title: "Food & Basic Necessities",
    description:
      "Help make food, clothing, hygiene items and other everyday essentials more accessible.",
    icon: "✳",
  },
  {
    number: "03",
    title: "Housing & Homelessness",
    description:
      "Help connect individuals and families experiencing hardship with practical support and resources.",
    icon: "⌂",
  },
  {
    number: "04",
    title: "Education & Opportunity",
    description:
      "Encourage learning and opportunity for children and people facing barriers to education.",
    icon: "▤",
  },
  {
    number: "05",
    title: "Health & Wellbeing",
    description:
      "Support access to essential wellbeing resources for people who need a helping hand.",
    icon: "＋",
  },
  {
    number: "06",
    title: "Community Outreach",
    description:
      "Build a culture of care by supporting older adults, struggling households and local communities.",
    icon: "◎",
  },
];

export default function DonatePage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  

 

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f6f6f3] text-[#171717]">
      {/* NAVIGATION */}
      <header className="sticky top-0 z-50 border-b border-black/10 bg-[#f6f6f3]/95 backdrop-blur-xl">
        <div className="mx-auto flex min-h-20 max-w-7xl items-center justify-between px-5 py-3 sm:px-6 lg:px-8">
          <Link
            href="/"
            onClick={closeMobileMenu}
            className="flex items-center gap-3"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-black text-xs font-bold tracking-wider text-white">
              CM
            </span>

            <span className="leading-none">
              <span className="block text-sm font-bold tracking-[0.18em]">
                CELEBRITY
              </span>

              <span className="mt-1 block text-[9px] font-medium tracking-[0.3em] text-black/45">
                MANAGEMENT
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 lg:flex">
            <Link href="/#talent" className="text-sm text-black/60 transition hover:text-black">
              Talent
            </Link>

            <Link href="/#fan-cards" className="text-sm text-black/60 transition hover:text-black">
              Fan Cards
            </Link>

            <Link href="/#bookings" className="text-sm text-black/60 transition hover:text-black">
              Bookings
            </Link>

            <Link href="/about" className="text-sm text-black/60 transition hover:text-black">
              About
            </Link>

            <Link href="/contact" className="text-sm text-black/60 transition hover:text-black">
              Contact
            </Link>
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <Link
              href="/member/login"
              className="rounded-full px-4 py-2.5 text-sm font-medium transition hover:bg-black/5"
            >
              Sign In
            </Link>

            <Link
              href="/member/register"
              className="rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-black/80"
            >
              Join Now
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-white lg:hidden"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
          >
            <span className="text-xl">
              {mobileMenuOpen ? "×" : "☰"}
            </span>
          </button>
        </div>

        {mobileMenuOpen && (
          <nav className="border-t border-black/10 bg-[#f6f6f3] px-5 py-3 lg:hidden">
            {[
              ["Talent", "/#talent"],
              ["Fan Cards", "/#fan-cards"],
              ["Bookings", "/#bookings"],
              ["About", "/about"],
              ["Contact", "/contact"],
            ].map(([label, href]) => (
              <Link
                key={label}
                href={href}
                onClick={closeMobileMenu}
                className="block border-b border-black/10 py-3.5 text-sm font-medium"
              >
                {label}
              </Link>
            ))}

            <div className="grid grid-cols-2 gap-3 py-4">
              <Link
                href="/member/login"
                onClick={closeMobileMenu}
                className="rounded-full border border-black/15 bg-white px-4 py-3 text-center text-sm font-medium"
              >
                Sign In
              </Link>

              <Link
                href="/member/register"
                onClick={closeMobileMenu}
                className="rounded-full bg-black px-4 py-3 text-center text-sm font-semibold text-white"
              >
                Join Now
              </Link>
            </div>
          </nav>
        )}
      </header>

     <section
  className="relative flex min-h-[650px] items-center overflow-hidden bg-cover bg-center"
  style={{
    backgroundImage:"url('/images/american-hope-children.jpeg')",
  }}
>
  {/* Dark overlay */}
  <div className="absolute inset-0 bg-black/55" />

  {/* Hero content */}
  <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-24">
    <div className="max-w-3xl text-white">

      <p className="mb-5 text-sm font-bold uppercase tracking-[0.3em] text-yellow-400">
        Management Foundation
      </p>

      <h1 className="text-4xl font-bold leading-tight sm:text-5xl md:text-7xl">
        Every Child Deserves
        <span className="block text-yellow-400">
          Hope and a Brighter Future.
        </span>
      </h1>

      <p className="mt-7 max-w-2xl text-base leading-8 text-white/90 sm:text-lg">
        Together, we can support vulnerable children, provide essential needs, improve access to education and healthcare, and bring hope to struggling families and communities around the world. Every act of kindness can make a difference and help build a brighter future for those in need.
      </p>

      <div className="mt-9 flex flex-wrap gap-4">
        <Link
          href="#our-mission"
          className="rounded-full border border-white/70 px-8 py-4 text-sm font-bold text-white transition hover:bg-white hover:text-black"
        >
          Learn About Our Mission
        </Link>
      </div>

    </div>
  </div>
</section>

{/* IMPACT SECTION */}
<section className="bg-[#f6f6f3] px-6 py-24">
  <div className="mx-auto max-w-7xl">

    <div className="mx-auto mb-16 max-w-2xl text-center">
      <p className="mb-3 text-sm font-bold uppercase tracking-[0.25em] text-yellow-600">
        Why Your Support Matters
      </p>

      <h2 className="text-3xl font-bold text-gray-900 sm:text-5xl">
        Every Life Deserves Hope.
      </h2>

      <p className="mt-5 leading-8 text-gray-600">
        Behind every photograph is a human life deserving of
        dignity, compassion, care, and opportunity. Your generosity
        can help make a difference.
      </p>
    </div>

    <div className="grid gap-8 md:grid-cols-3">

 {/* DONATION APPRECIATION */}
<div className="overflow-hidden rounded-3xl bg-white shadow-sm">
  <img
    src="/images/thank-you.jpeg"
    alt="Children holding a thank-you message for donations"
    className="h-64 w-full object-cover"
  />

  <div className="p-7">
    <h3 className="text-xl font-bold text-gray-900">
      Your Support Makes a Difference
    </h3>

    <p className="mt-4 text-sm leading-7 text-gray-600">
  The Management Foundation team visited these children to
  share love, kindness, and encouragement. It was a special
  opportunity to spend time with them, bring smiles to their
  faces, and remind them that they are valued and cared for.
  We believe every child deserves love, attention, and hope
  for a brighter future.
</p>
  </div>
</div>

      {/* CHILDREN */}
      <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
        <img
          src="/images/vulnerable-children.jpeg"
          alt="Child in need of support"
          className="h-64 w-full object-cover"
        />

        <div className="p-7">
          <h3 className="text-xl font-bold text-gray-900">
            Supporting Vulnerable Children
          </h3>

          <p className="mt-4 text-sm leading-7 text-gray-600">
            Children deserve love, care, safety, and the opportunity
            to enjoy a brighter future. Your support can help provide
            essential needs and opportunities.
          </p>
        </div>
      </div>

      {/* EDUCATION */}
      <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
        <img
          src="/images/education-support.jpeg"
          alt="Children with mobility aids outside a school"
          className="h-64 w-full object-cover"
        />

        <div className="p-7">
          <h3 className="text-xl font-bold text-gray-900">
            Education and Inclusion
          </h3>

          <p className="mt-4 text-sm leading-7 text-gray-600">
            Every child deserves access to education, equal
            opportunities, and the support needed to learn,
            grow, and reach their potential.
          </p>
        </div>
      </div>

      {/* HEALTHCARE */}
      <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
        <img
          src="/images/healthcare-support.jpeg"
          alt="Patient receiving care in a hospital"
          className="h-64 w-full object-cover"
        />

        <div className="p-7">
          <h3 className="text-xl font-bold text-gray-900">
            Access to Healthcare
          </h3>

          <p className="mt-4 text-sm leading-7 text-gray-600">
  Across Africa, many vulnerable individuals and families
  struggle to access affordable healthcare. We hope to make
  a difference by supporting those who cannot afford proper
  medical attention, helping improve access to essential
  healthcare services, and bringing hope to communities
  facing health challenges. Everyone deserves the opportunity
  to live a healthier and better life.
</p>
        </div>

        {/* DONATION BUTTON CARD */}
    <div className="rounded-[1.7rem] bg-white p-8 text-center text-[#171717] shadow-2xl sm:p-10">

      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f5ead6] text-3xl font-bold text-[#9b783f]">
        ₿
      </div>

      <h3 className="mt-6 text-2xl font-semibold">
        Make a Difference Today
      </h3>

      <p className="mt-4 text-sm leading-7 text-black/50">
        Your support matters. Choose to make a contribution
        using our secure Bitcoin donation instructions.
      </p>

      <Link
        href="/donate/bitcoin"
        className="mt-8 flex min-h-14 w-full items-center justify-center rounded-full bg-[#d4b477] px-6 py-4 text-sm font-bold text-black transition hover:bg-[#c5a365]"
      >
        Donate Now →
      </Link>

    </div>
      </div>

    </div>

  </div>
</section>

      {/* OUR MISSION */}
      <section id="our-mission" className="scroll-mt-24 bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-6 sm:py-24 lg:grid-cols-2 lg:items-center lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#a78345]">
              Why we care
            </p>

            <h2 className="mt-4 max-w-xl text-4xl font-semibold leading-tight tracking-[-0.04em] sm:text-5xl">
              A brighter tomorrow starts when we stand together.
            </h2>
          </div>

          <div>
            <p className="text-base leading-8 text-black/60">
              Management Foundation is a charitable initiative dedicated to helping vulnerable children, struggling families, homeless individuals, and communities in need around the world.
            </p>

            <p className="mt-5 text-sm leading-7 text-black/45">
              Our mission is to bring people together to provide support through food, shelter, education, healthcare, and other basic needs.

We believe everyone deserves love, care, and a chance at a better future. Together, we can make a difference.
            </p>
          </div>
        </div>
      </section>

      {/* PROGRAMMES */}
      <section className="border-y border-black/5 bg-[#f6f6f3]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-24 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#a78345]">
              Where we hope to help
            </p>

            <h2 className="mt-4 text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
              Care that reaches further.
            </h2>

            <p className="mt-5 text-sm leading-7 text-black/50">
              These are the focus areas the foundation aims to support as
              partnerships, resources and programmes are developed.
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {programmes.map((programme) => (
              <article
                key={programme.number}
                className="group rounded-[1.4rem] border border-black/10 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f3ecdf] text-2xl text-[#9b783f]">
                    {programme.icon}
                  </span>

                  <span className="text-xs font-semibold tracking-widest text-black/25">
                    {programme.number}
                  </span>
                </div>

                <h3 className="mt-7 text-xl font-semibold tracking-tight">
                  {programme.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-black/50">
                  {programme.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* DONATION */}
<section id="donate" className="scroll-mt-24 bg-[#111b2a] text-white">
  <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-6 sm:py-24 lg:grid-cols-2 lg:items-center lg:px-8">

    <div>
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#d4b477]">
        Make a Contribution
      </p>

      <h2 className="mt-4 max-w-xl text-4xl font-semibold leading-tight tracking-[-0.04em] sm:text-5xl">
        Your Kindness Can Help Create Change.
      </h2>

      <p className="mt-5 max-w-xl text-sm leading-7 text-white/55">
        Every act of generosity can help bring hope, care and
        opportunities to vulnerable children, families and
        struggling communities.
      </p>

      <div className="mt-8 space-y-4 text-sm text-white/65">
        <p className="flex gap-3">
          <span className="text-[#d4b477]">✓</span>
          Support vulnerable children and families.
        </p>

        <p className="flex gap-3">
          <span className="text-[#d4b477]">✓</span>
          Help provide essential needs and resources.
        </p>

        <p className="flex gap-3">
          <span className="text-[#d4b477]">✓</span>
          Be part of a community built on compassion.
        </p>
      </div>
    </div>

    

  </div>
</section>

      {/* TRANSPARENCY */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#a78345]">
              Trust matters
            </p>

            <h2 className="mt-4 text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
              Giving should come with clarity.
            </h2>

            <p className="mt-5 text-sm leading-7 text-black/50">
              Before fundraising begins, publish the foundation’s legal
              status, responsible leadership, partner organisations,
              donation-handling process and clear reporting on how funds
              are used. Donors should be able to understand where their
              contributions go.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              ["Clear purpose", "Explain the needs each fundraising appeal is intended to address."],
              ["Responsible handling", "Keep accurate records and use appropriate financial controls."],
              ["Honest updates", "Share verifiable progress and financial updates with supporters."],
            ].map(([title, description]) => (
              <div
                key={title}
                className="rounded-2xl border border-black/10 bg-[#f8f8f6] p-6"
              >
                <h3 className="font-semibold">{title}</h3>

                <p className="mt-3 text-sm leading-7 text-black/50">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CLOSING CTA */}
      <section className="bg-[#e9dfcd]">
        <div className="mx-auto max-w-5xl px-5 py-16 text-center sm:px-6 sm:py-20">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#8b6a36]">
            Together, we can make a difference
          </p>

          <h2 className="mt-4 text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
            A little kindness can mean a lot.
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-black/55">
            A stronger community begins when people look out for one
            another. Thank you for taking the time to learn about this
            mission.
          </p>

          <a
            href="#donate"
            className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-[#171717] px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-black/80"
          >
            Explore Donation Details
          </a>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-black/10 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-8 sm:flex-row">
            <div>
              <p className="text-sm font-bold tracking-[0.16em]">
                Management Foundation
              </p>

              <p className="mt-3 max-w-sm text-sm leading-6 text-black/45">
                Together, We Can Make a Difference.
              </p>

              <p className="mt-2 text-xs text-black/35">
                A charitable initiative name; legal and organisational
                details should be confirmed before public fundraising.
              </p>
            </div>

            <div className="flex flex-wrap gap-x-7 gap-y-3 text-sm text-black/50">
              <Link href="/" className="hover:text-black">Home</Link>
              <Link href="/celebrities" className="hover:text-black">Celebrities</Link>
              <Link href="/fan-card/apply" className="hover:text-black">Fan Cards</Link>
              <Link href="/contact" className="hover:text-black">Contact</Link>
            </div>
          </div>

          <div className="mt-9 border-t border-black/10 pt-6 text-xs text-black/35">
            © {new Date().getFullYear()} American Hope Foundation. All rights reserved.
          </div>
        </div>
      </footer>
    </main>
  );
}