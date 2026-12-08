"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowRight, Bug, Home, Building2, HardHat, Leaf, Sparkles, Smile, Armchair } from "lucide-react";
import QuoteChat from "@/components/QuoteChat";
import { PageHero, SectionTitle, GoodbyeBanner } from "@/components/brand";

const reasons = [
  {
    icon: Bug,
    title: "Pest-Busting Pros",
    desc: "No pest is too big, too small, or too creepy-crawly — from ants in the attic to termites in the toolshed.",
  },
  {
    icon: Home,
    title: "Residential Refuge",
    desc: "We keep your home pest-free, so it stays the sanctuary it's meant to be.",
  },
  {
    icon: Building2,
    title: "Commercial Commandos",
    desc: "We keep your business pest-free — because a cockroach has no place at a client meeting.",
  },
  {
    icon: HardHat,
    title: "Pre-construction Pros",
    desc: "Protection before the building even goes up, laying the foundation for pest-free success.",
  },
  {
    icon: Leaf,
    title: "Eco-Friendly Enforcers",
    desc: "We use eco-friendly pest control methods that get the job done with care.",
  },
];

const philosophy = [
  { icon: Sparkles, title: "Pest-free spaces", desc: "We eliminate the pests and secure your space." },
  { icon: Smile,    title: "Happy faces",      desc: "Professional, friendly service from start to finish." },
  { icon: Armchair, title: "A relaxed experience", desc: "Pests are stressful. We aim to lighten the load along the way." },
];

export default function AboutClient() {
  const [quoteOpen, setQuoteOpen] = useState(false);

  return (
    <>
      <PageHero
        eyebrow="Our Story"
        title="About"
        accent="Hire a Pestie"
        text="Your pest inspection & control partner — where pest problems meet their solutions."
        image="/hero.jpeg"
      />

      {/* Story */}
      <section className="py-10 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 grid md:grid-cols-2 gap-8 md:gap-16 items-center">
          <div className="relative aspect-[4/3] md:aspect-square rounded-3xl overflow-hidden border border-violet-100 shadow-card-lg">
            <Image
              src="/hero.jpeg"
              alt="A Hire a Pestie technician outside a Melbourne home"
              fill
              className="object-cover object-center"
              sizes="(min-width: 768px) 50vw, 100vw"
            />
            <div className="absolute bottom-4 left-4 bg-white border border-violet-100 px-4 py-2 rounded-xl shadow-card">
              <p className="text-ink-900 font-bold text-sm">Hire a Pestie</p>
              <p className="text-violet-700 text-xs font-medium">Your Pest Inspection &amp; Control Partner</p>
            </div>
          </div>

          <div>
            <h2 className="font-display font-bold text-2xl md:text-4xl text-ink-900 mb-4">
              Welcome to the quirky world of Hire a Pestie.
            </h2>
            <div className="space-y-3 text-ink-500 text-sm md:text-base leading-relaxed">
              <p>
                Are you tired of pests crashing your home, causing chaos, and stealing the spotlight? That&apos;s where we come in. With
                pest-removal skills and years of dedicated experience, our mission is simple: rid your world of those pesky critters.
              </p>
              <p>
                Meet the &ldquo;X-Pest&rdquo; team — the Avengers of Ants, the Exterminators of Evil and the Protectors of Pantries.
                We serve homes and businesses across Melbourne, Geelong, Bendigo and Ballarat.
              </p>
              <p>
                We&apos;re so confident in our work that we back it with our &ldquo;Party-Pooping Pests, Be Gone!&rdquo; guarantee.
              </p>
            </div>
            <button
              onClick={() => setQuoteOpen(true)}
              className="inline-flex items-center gap-2 mt-6 px-6 py-3 bg-accent-500 text-white text-sm font-semibold rounded-full"
            >
              Get a free quote <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section className="py-10 md:py-20 bg-dots border-y border-violet-100">
        <div className="max-w-7xl mx-auto px-5">
          <SectionTitle>Why Choose Us?</SectionTitle>
          <div className="flex flex-wrap justify-center gap-5">
            {reasons.map((r) => (
              <div key={r.title} className="w-full sm:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.834rem)] p-5 md:p-6 rounded-2xl bg-white border border-violet-100 shadow-card text-center flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-violet-50 flex items-center justify-center mb-3">
                  <r.icon className="w-8 h-8 text-violet-600" />
                </div>
                <h3 className="font-display font-bold text-lg text-ink-900 mb-1">{r.title}</h3>
                <p className="text-ink-500 text-sm leading-relaxed">{r.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Philosophy */}
      <section className="py-10 md:py-20 bg-white">
        <div className="max-w-5xl mx-auto px-5">
          <div className="text-center mb-8 md:mb-12">
            <p className="text-violet-700 text-xs font-bold tracking-widest uppercase mb-2">What we believe</p>
            <h2 className="font-display font-bold text-3xl md:text-4xl text-ink-900">The &lsquo;Hire a Pestie&rsquo; Philosophy</h2>
            <p className="text-ink-500 mt-3 max-w-xl mx-auto text-sm md:text-base">
              We believe in three things — and the Pestie Promise: eliminate the pests, secure the space, and stay professional throughout.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {philosophy.map((p) => (
              <div key={p.title} className="p-6 rounded-2xl bg-violet-50 border border-violet-100 shadow-card text-center">
                <div className="w-12 h-12 mx-auto rounded-full bg-accent-500 border border-violet-100 flex items-center justify-center mb-3">
                  <p.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-display font-bold text-lg text-ink-900 mb-1">{p.title}</h3>
                <p className="text-ink-500 text-sm leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <GoodbyeBanner title="Ready to evict the uninvited guests?" text="Call us now, and let the pest removal begin!" />

      <QuoteChat isOpen={quoteOpen} onClose={() => setQuoteOpen(false)} />
    </>
  );
}
