"use client";

import { Phone, ShieldCheck, Leaf, Clock, Star, CheckCircle2 } from "lucide-react";
import QuoteChat from "@/components/QuoteChat";

const PHONE = "0448 163 783";
const PHONE_TEL = "+61448163783";

const trustPoints = [
  { Icon: ShieldCheck, label: "Licensed & fully insured" },
  { Icon: Leaf,        label: "Pet & family safe" },
  { Icon: Clock,       label: "Same-week bookings" },
];

const benefits = [
  "Instant online price — no waiting for callbacks",
  "Cockroaches, ants, spiders, silverfish & more",
  "6–12 month warranty on general pest treatments",
  "Technician arrives in a marked vehicle, on time",
];

export default function PestControlQuoteClient() {
  return (
    <div className="bg-gradient-to-b from-ink-900 via-ink-900 to-lime-950 min-h-screen">
      {/* Phone bar */}
      <div className="bg-lime-400 text-ink-900">
        <div className="max-w-6xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
          <span className="text-xs sm:text-sm font-semibold">
            Melbourne&apos;s trusted pest control — ⭐ 4.9 Google rating
          </span>
          <a
            href={`tel:${PHONE_TEL}`}
            className="flex items-center gap-1.5 text-sm font-black hover:underline whitespace-nowrap"
          >
            <Phone className="w-4 h-4" /> {PHONE}
          </a>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12 lg:py-16">
        <div className="grid lg:grid-cols-[1fr_460px] gap-8 lg:gap-12 items-start">
          {/* Left: copy */}
          <div className="text-white">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-3 py-1 text-xs font-semibold text-lime-200">
              <span className="w-1.5 h-1.5 rounded-full bg-lime-400 animate-pulse" />
              Free instant quote — no obligation
            </div>

            <h1 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl mt-4 leading-[1.1]">
              General Pest Control in Melbourne —{" "}
              <span className="text-lime-400">from $220</span>
            </h1>

            <p className="text-white/70 text-base sm:text-lg mt-4 max-w-xl leading-relaxed">
              Cockroaches, ants, spiders, silverfish and more. Get your instant
              price in under 60 seconds — licensed, insured and family-safe.
            </p>

            {/* Trust bar */}
            <div className="flex flex-wrap gap-3 sm:gap-5 mt-6">
              {trustPoints.map(({ Icon, label }) => (
                <div key={label} className="flex items-center gap-2 text-sm text-white/80">
                  <Icon className="w-4 h-4 text-lime-400 shrink-0" />
                  <span className="font-medium">{label}</span>
                </div>
              ))}
            </div>

            {/* Benefits list */}
            <ul className="mt-8 space-y-2.5">
              {benefits.map(b => (
                <li key={b} className="flex items-start gap-3 text-white/85 text-sm sm:text-base">
                  <CheckCircle2 className="w-5 h-5 text-lime-400 shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            {/* Review snippet */}
            <div className="mt-8 bg-white/5 border border-white/10 rounded-2xl p-4 max-w-md">
              <div className="flex items-center gap-1 mb-2">
                {[0, 1, 2, 3, 4].map(i => (
                  <Star key={i} className="w-4 h-4 fill-lime-400 text-lime-400" />
                ))}
                <span className="text-xs text-white/50 ml-1">Google review</span>
              </div>
              <p className="text-white/75 text-sm leading-relaxed">
                &ldquo;Awesome service, very reasonable pricing. They&apos;ve been
                doing our treatment for 2 years — no complaints at all. Highly
                recommend.&rdquo;
              </p>
              <p className="text-white/40 text-xs mt-2">— Neelesh S., Melbourne</p>
            </div>

            {/* Mobile phone CTA */}
            <a
              href={`tel:${PHONE_TEL}`}
              className="lg:hidden mt-8 w-full py-4 flex items-center justify-center gap-2 bg-accent-500 hover:bg-accent-600 text-white font-bold rounded-2xl text-base active:scale-[0.98] transition-all"
            >
              <Phone className="w-5 h-5" /> Or call {PHONE}
            </a>
          </div>

          {/* Right: embedded wizard */}
          <div className="lg:sticky lg:top-6">
            <QuoteChat
              isOpen
              onClose={() => { /* no-op in embedded mode */ }}
              embedded
              initialState={{ step: 2, serviceId: "general-pest" }}
            />
            <p className="hidden lg:block text-center text-white/40 text-xs mt-3">
              Takes ~60 seconds · Quote PDF emailed instantly
            </p>
          </div>
        </div>
      </div>

      <footer className="border-t border-white/10 py-6 text-center">
        <p className="text-white/40 text-xs">
          © Hire A Pestie · Licensed & insured pest control · Melbourne, VIC
        </p>
      </footer>
    </div>
  );
}
