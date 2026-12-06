"use client";

import { Phone, ShieldCheck, Leaf, Clock, Star, CheckCircle2 } from "lucide-react";
import QuoteChat from "@/components/QuoteChat";

const PHONE = "0448 163 783";
const PHONE_TEL = "+61448163783";

const trustPoints = [
  { Icon: ShieldCheck, label: "Licensed & insured" },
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
        <div className="max-w-5xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
          <span className="text-xs sm:text-sm font-semibold">
            ⭐ 4.9 Google rating · Melbourne-wide
          </span>
          <a
            href={`tel:${PHONE_TEL}`}
            className="flex items-center gap-1.5 text-sm font-black hover:underline whitespace-nowrap"
          >
            <Phone className="w-4 h-4" /> {PHONE}
          </a>
        </div>
      </div>

      {/* Hero: form is the focal point */}
      <div className="px-4 pt-8 sm:pt-12 pb-10">
        <div className="max-w-xl mx-auto text-center text-white">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-3 py-1 text-xs font-semibold text-lime-200">
            <span className="w-1.5 h-1.5 rounded-full bg-lime-400 animate-pulse" />
            Free instant quote — no obligation
          </div>
          <h1 className="font-display font-black text-3xl sm:text-4xl mt-4 leading-[1.1]">
            General Pest Control —{" "}
            <span className="text-lime-400">from $220</span>
          </h1>
          <p className="text-white/70 text-sm sm:text-base mt-3 max-w-md mx-auto">
            Get your price in under 60 seconds. Start below 👇
          </p>
        </div>

        {/* The form */}
        <div className="mt-6 sm:mt-8">
          <QuoteChat
            isOpen
            onClose={() => { /* no-op in embedded mode */ }}
            embedded
            initialState={{ step: 2, serviceId: "general-pest" }}
          />
        </div>

        {/* Trust row directly under form */}
        <div className="max-w-md mx-auto mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          {trustPoints.map(({ Icon, label }) => (
            <div key={label} className="flex items-center gap-1.5 text-xs sm:text-sm text-white/70">
              <Icon className="w-4 h-4 text-lime-400 shrink-0" />
              <span className="font-medium">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Supporting content below the fold */}
      <div className="max-w-3xl mx-auto px-4 pb-12">
        <div className="grid sm:grid-cols-2 gap-5">
          {/* Benefits */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
            <h2 className="font-display font-black text-white text-lg mb-3">What you get</h2>
            <ul className="space-y-2.5">
              {benefits.map(b => (
                <li key={b} className="flex items-start gap-2.5 text-white/80 text-sm leading-snug">
                  <CheckCircle2 className="w-4 h-4 text-lime-400 shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Review */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
            <div className="flex items-center gap-1 mb-2">
              {[0, 1, 2, 3, 4].map(i => (
                <Star key={i} className="w-4 h-4 fill-lime-400 text-lime-400" />
              ))}
              <span className="text-xs text-white/50 ml-1">Google review</span>
            </div>
            <p className="text-white/80 text-sm leading-relaxed">
              &ldquo;Awesome service, very reasonable pricing. They&apos;ve been
              doing our treatment for 2 years — no complaints at all. Highly
              recommend.&rdquo;
            </p>
            <p className="text-white/40 text-xs mt-2">— Neelesh S., Melbourne</p>
          </div>
        </div>

        <a
          href={`tel:${PHONE_TEL}`}
          className="mt-6 w-full py-4 flex items-center justify-center gap-2 bg-accent-500 hover:bg-accent-600 text-white font-bold rounded-2xl text-base active:scale-[0.98] transition-all"
        >
          <Phone className="w-5 h-5" /> Prefer to talk? Call {PHONE}
        </a>
      </div>

      <footer className="border-t border-white/10 py-6 text-center">
        <p className="text-white/40 text-xs">
          © Hire A Pestie · Licensed & insured pest control · Melbourne, VIC
        </p>
      </footer>
    </div>
  );
}
