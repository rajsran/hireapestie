"use client";

// Shared design pieces so every page has the same look as the homepage.
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CalendarDays, Phone } from "lucide-react";
import QuoteChat from "@/components/QuoteChat";

const PHONE_HREF = "tel:0448163783";
const PHONE_TEXT = "0448 163 783";

/** Mascot badge + two-tone wordmark. */
export function BrandLogo() {
  return (
    <span className="flex items-center gap-2 sm:gap-3 min-w-0">
      <Image src="/mascot-badge.png" alt="" width={72} height={72} className="h-[54px] w-[54px] md:h-16 md:w-16 object-contain shrink-0" priority />
      <span className="leading-none min-w-0">
        <span className="block font-display font-extrabold text-[1.3rem] min-[400px]:text-[1.55rem] md:text-[1.75rem] text-ink-900 whitespace-nowrap">
          Hire-a-<span className="text-violet-600">Pestie</span>
        </span>
        <span className="block mt-1 text-[9px] min-[400px]:text-[10.5px] md:text-xs font-medium tracking-[0.06em] text-ink-900 uppercase whitespace-nowrap">
          Pest Control Specialists
        </span>
      </span>
    </span>
  );
}

export function HeroWave() {
  return (
    <svg viewBox="0 0 1440 70" preserveAspectRatio="none" className="absolute -bottom-px left-0 w-full h-8 md:h-14" aria-hidden>
      <path d="M0 18C240 78 520 70 800 42S1260 8 1440 30V70H0Z" fill="#4FAE22" />
      <path d="M0 32C260 86 540 78 820 52S1260 22 1440 44V70H0Z" fill="#FFFFFF" />
    </svg>
  );
}

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  accent?: string;
  text?: string;
  image: string;
  /** Show the quote + call buttons (default true). */
  actions?: boolean;
  children?: React.ReactNode;
}

/** Photo hero with a dark-green fade, two-tone headline and curved green edge. */
export function PageHero({ eyebrow, title, accent, text, image, actions = true, children }: PageHeroProps) {
  const [quoteOpen, setQuoteOpen] = useState(false);
  return (
    <section className="relative overflow-hidden bg-navy-900 pt-[68px] md:pt-[76px]">
      <Image src={image} alt="" fill priority sizes="100vw" className="object-cover object-[70%_center] hero-zoom" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#06200a]/95 via-[#06200a]/75 to-[#06200a]/20" aria-hidden />

      <div className="hero-stagger relative max-w-7xl mx-auto px-5 pt-10 pb-16 md:pt-16 md:pb-24">
        {eyebrow && (
          <p className="inline-block mb-4 rounded-full bg-violet-400/20 border border-violet-400/50 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-white">
            {eyebrow}
          </p>
        )}
        <h1 className="font-display font-extrabold text-white text-3xl sm:text-4xl md:text-6xl leading-[1.15] max-w-3xl">
          {title}
          {accent && <> <span className="text-violet-400">{accent}</span></>}
        </h1>
        <span className="block w-24 h-1 rounded-full bg-violet-400 mt-5" aria-hidden />
        {text && <p className="mt-5 text-white/90 text-base md:text-lg leading-relaxed max-w-xl">{text}</p>}

        {actions && (
          <div className="mt-7 flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => setQuoteOpen(true)}
              className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-accent-500 text-white font-bold"
            >
              <CalendarDays className="w-5 h-5" /> Get Quotes in Minutes <ArrowRight className="w-4 h-4" />
            </button>
            <a href={PHONE_HREF} className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full border-2 border-white/50 text-white font-semibold hover:bg-white/10 transition-colors">
              <Phone className="w-4 h-4" /> {PHONE_TEXT}
            </a>
          </div>
        )}
        {children}
      </div>

      <HeroWave />
      {actions && <QuoteChat isOpen={quoteOpen} onClose={() => setQuoteOpen(false)} />}
    </section>
  );
}

/** Centred heading with green rules either side. */
export function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 md:gap-5 mb-7 md:mb-10">
      <span className="flex-1 h-[3px] rounded-full bg-violet-400" aria-hidden />
      <h2 className="font-display font-bold text-xl sm:text-2xl md:text-4xl text-ink-900 text-center">{children}</h2>
      <span className="flex-1 h-[3px] rounded-full bg-violet-400" aria-hidden />
    </div>
  );
}

export const pests = [
  { name: "Ant Control",     image: "/pest-ant.jpg",     icon: (
    <g><ellipse cx="32" cy="19" rx="5" ry="5" /><ellipse cx="32" cy="30" rx="4" ry="6" /><ellipse cx="32" cy="43" rx="7" ry="9" />
      <path d="M29 15l-6-6M35 15l6-6M29 27l-11-6-3 3M35 27l11-6 3 3M29 31l-13 2M35 31l13 2M30 35l-10 10-1 6M34 35l10 10 1 6" fill="none" strokeWidth="2.6" /></g>) },
  { name: "Spider Control",  image: "/pest-spider.jpg",  icon: (
    <g><circle cx="32" cy="25" r="6" /><ellipse cx="32" cy="39" rx="9" ry="11" />
      <path d="M27 26L16 19l-3-8M37 26l11-7 3-8M26 31l-13-2-5 5M38 31l13-2 5 5M26 36l-11 5-2 10M38 36l11 5 2 10M28 42l-7 8v7M36 42l7 8v7" fill="none" strokeWidth="2.8" /></g>) },
  { name: "Rodent Control",  image: "/pest-rodent.jpg",  icon: (
    <g><path d="M10 40c0-11 10-19 23-18 6 0 9 2 12 5 5 1 10 6 12 11-4 3-9 3-13 3l-3 5h-5l1-4H24l-3 4h-5l2-6c-5 0-8 0-8 0z" />
      <circle cx="42" cy="24" r="5" /><path d="M11 40c-7 1-8 8-1 9s12-1 18 1" fill="none" strokeWidth="2.6" /></g>) },
  { name: "Termite Control", image: "/pest-termite.jpg", icon: (
    <g><ellipse cx="32" cy="15" rx="6" ry="7" /><ellipse cx="32" cy="27" rx="5" ry="5" /><ellipse cx="32" cy="43" rx="7" ry="13" />
      <path d="M28 10l-5-5M36 10l5-5M27 26l-10-5M37 26l10-5M27 30l-11 4M37 30l11 4M27 35l-9 10M37 35l9 10" fill="none" strokeWidth="2.6" /></g>) },
];

/** The four "no pests" tiles. */
export function PestStrip() {
  return (
    <section className="bg-white pt-4 md:pt-8">
      <div className="max-w-5xl mx-auto px-4 grid grid-cols-4 gap-2 sm:gap-4">
        {pests.map((p) => (
          <Link
            key={p.name}
            href="/services#pests"
            className="pest-tile flex flex-col items-center gap-2 rounded-2xl bg-violet-50 px-1 py-3 md:py-5 shadow-sm hover:-translate-y-0.5 hover:shadow-card transition-all"
          >
            <svg viewBox="0 0 64 64" className="w-14 h-14 md:w-20 md:h-20" aria-hidden>
              <g fill="#111827" stroke="#111827" strokeLinecap="round" strokeLinejoin="round" transform="translate(7 7) scale(0.78)">{p.icon}</g>
              <g fill="none" stroke="#EF4423" strokeWidth="4"><circle cx="32" cy="32" r="29" /><path d="M11.5 11.5l41 41" /></g>
            </svg>
            <span className="font-display font-semibold text-ink-900 text-[11px] sm:text-sm md:text-base text-center leading-tight">{p.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

/** Dark-green call-to-action card used near the bottom of pages. */
export function GoodbyeBanner({
  title = "Say Goodbye to Pests!",
  text = "Get a free quote today and enjoy a pest-free home.",
}: { title?: string; text?: string }) {
  const [quoteOpen, setQuoteOpen] = useState(false);
  return (
    <section className="bg-white py-10 md:py-14">
      <div className="max-w-5xl mx-auto px-4">
        <div className="rounded-2xl md:rounded-3xl bg-gradient-to-r from-navy-900 to-navy-700 p-5 md:p-8 flex flex-col sm:flex-row items-center gap-4 md:gap-7 text-center sm:text-left shadow-card-lg">
          <svg viewBox="0 0 64 56" className="w-20 h-16 md:w-28 md:h-24 shrink-0 text-violet-400" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4 28L32 5l28 23M12 24v27h40V24M27 51V37h10v14" />
          </svg>
          <div className="flex-1">
            <h2 className="font-display font-bold text-white text-2xl md:text-3xl">{title}</h2>
            <p className="text-white/85 text-sm md:text-base mt-1">{text}</p>
          </div>
          <button
            onClick={() => setQuoteOpen(true)}
            className="shrink-0 inline-flex items-center justify-center gap-2 w-full sm:w-auto px-7 py-3.5 rounded-full bg-accent-500 text-white font-bold text-sm md:text-base"
          >
            Request a Quote <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
      <QuoteChat isOpen={quoteOpen} onClose={() => setQuoteOpen(false)} />
    </section>
  );
}

export function FloatingCall() {
  return (
    <a
      href={PHONE_HREF}
      aria-label={`Call us on ${PHONE_TEXT}`}
      className="call-float fixed right-4 bottom-4 md:right-6 md:bottom-6 z-30 w-16 h-16 rounded-full bg-accent-500 text-white border-4 border-white flex items-center justify-center"
    >
      <Phone className="w-7 h-7 fill-white" />
    </a>
  );
}

export function FooterWave() {
  return (
    <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="block w-full h-8 md:h-14 bg-white" aria-hidden>
      <path d="M0 22C260 62 520 58 800 34S1260 2 1440 20V60H0Z" fill="#6CC52B" />
      <path d="M0 36C280 72 560 66 840 44S1260 18 1440 34V60H0Z" fill="#12480F" />
    </svg>
  );
}
