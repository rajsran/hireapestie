import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShieldCheck, Leaf, Clock, ArrowRight, CheckCircle2 } from "lucide-react";
import { SUBURBS, getSuburb } from "@/lib/suburbs";
import { PageHero, PestStrip, GoodbyeBanner } from "@/components/brand";

const BASE = "https://hireapestie.com.au";

export function generateStaticParams() {
  return SUBURBS.map((s) => ({ suburb: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ suburb: string }> }): Promise<Metadata> {
  const { suburb } = await params;
  const s = getSuburb(suburb);
  if (!s) return {};
  const url = `${BASE}/pest-control/${s.slug}`;
  const title = `Pest Control ${s.name} | Licensed & Eco-Friendly Treatments — Hire a Pestie`;
  const description = `Local pest control in ${s.name}. Residential, commercial and pre-construction termite protection — licensed, fully insured and family-safe. Free quotes, fast response. Call 0448 163 783.`;
  return {
    title,
    description,
    keywords: [
      `pest control ${s.name}`,
      `pest inspection ${s.name}`,
      `termite treatment ${s.name}`,
      `rodent control ${s.name}`,
      `bed bug treatment ${s.name}`,
      `commercial pest control ${s.name}`,
      `residential pest control ${s.name}`,
      `eco-friendly pest control ${s.name}`,
    ],
    openGraph: {
      type: "website",
      url,
      title,
      description,
      images: [{ url: "/hero.jpeg", width: 1536, height: 1024, alt: `Pest control in ${s.name}` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/hero.jpeg"],
    },
    alternates: { canonical: url },
  };
}

const SERVICES = [
  { title: "Residential Pest Control", desc: "Homes, units, townhouses and estates — thorough, family-safe treatments." },
  { title: "Commercial Pest Control", desc: "Restaurants, cafes, offices, factories and more — tailored to your site." },
  { title: "Pest Inspections", desc: "Pre-purchase, routine and problem-solving inspections by licensed techs." },
  { title: "Pre-construction Termite Protection", desc: "Physical and chemical barriers installed before your build continues." },
  { title: "Termite Treatment", desc: "Full termite management plans including monitoring stations and baiting." },
  { title: "Rodents, Cockroaches, Ants & More", desc: "Targeted treatments for every common pest, with prevention built in." },
];

export default async function SuburbPage({ params }: { params: Promise<{ suburb: string }> }) {
  const { suburb } = await params;
  const s = getSuburb(suburb);
  if (!s) notFound();

  const url = `${BASE}/pest-control/${s.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: BASE },
          { "@type": "ListItem", position: 2, name: "Services", item: `${BASE}/services` },
          { "@type": "ListItem", position: 3, name: `Pest Control ${s.name}`, item: url },
        ],
      },
      {
        "@type": "Service",
        name: `Pest Control ${s.name}`,
        description: s.intro,
        serviceType: "Pest Control",
        provider: { "@id": `${BASE}/#business` },
        areaServed: { "@type": "City", name: s.name },
        url,
      },
      {
        "@type": "LocalBusiness",
        "@id": `${url}#business`,
        name: `Hire a Pestie — ${s.name}`,
        url,
        telephone: "+61448163783",
        email: "info@hireapestie.com.au",
        image: `${BASE}/hero.jpeg`,
        priceRange: "$$",
        address: { "@type": "PostalAddress", addressLocality: s.name, addressRegion: "VIC", addressCountry: "AU" },
        areaServed: [s.name, ...s.nearbyAreas].map((n) => ({ "@type": "City", name: n })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <PageHero
        eyebrow={s.region}
        title="Pest Control"
        accent={s.name}
        text={s.tagline}
        image="/hero-van-home.jpg"
      />
      <PestStrip />
      <p className="max-w-3xl mx-auto px-5 pt-8 text-center text-ink-500">{s.intro}</p>

      {/* Why us */}
      <section className="py-14 bg-white">
        <div className="max-w-5xl mx-auto px-6 grid md:grid-cols-3 gap-5">
          {[
            { Icon: ShieldCheck, title: "Licensed & Insured", desc: "Fully certified technicians and public liability cover." },
            { Icon: Leaf,        title: "Eco-Friendly",       desc: "Family and pet-safe products, chosen for your home." },
            { Icon: Clock,       title: "Fast Response",      desc: "Same-week bookings across the region, 24/7 callouts." },
          ].map(({ Icon, title, desc }) => (
            <div key={title} className="p-5 bg-white border border-violet-100 rounded-2xl shadow-card">
              <div className="w-10 h-10 bg-violet-400 border border-violet-100 rounded-xl flex items-center justify-center mb-3">
                <Icon className="w-5 h-5 text-navy-900" />
              </div>
              <h2 className="font-display font-bold text-lg text-ink-900 mb-1">{title}</h2>
              <p className="text-ink-500 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Services */}
      <section className="py-14 bg-violet-50/40 border-y border-violet-100">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="font-display font-bold text-3xl md:text-4xl text-ink-900 mb-2">
            Pest control services we offer in {s.name}
          </h2>
          <p className="text-ink-500 mb-8 max-w-2xl">Everything you need from a local pest control team — all under one roof.</p>
          <div className="grid md:grid-cols-2 gap-4">
            {SERVICES.map(({ title, desc }) => (
              <div key={title} className="flex gap-3 p-5 bg-white border border-violet-100 rounded-2xl">
                <CheckCircle2 className="w-5 h-5 text-violet-700 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-ink-900 mb-1">{title}</h3>
                  <p className="text-ink-500 text-sm leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8">
            <Link href="/services" className="inline-flex items-center gap-2 text-violet-700 font-semibold text-sm hover:gap-3 transition-all">
              Browse all services <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Nearby areas */}
      <section className="py-14 bg-white">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="font-display font-bold text-2xl md:text-3xl text-ink-900 mb-2">Areas we service around {s.name}</h2>
          <p className="text-ink-500 mb-6 max-w-2xl">We cover {s.name} and all surrounding suburbs. Not sure if we come to you? Give us a call.</p>
          <div className="flex flex-wrap gap-2">
            {s.nearbyAreas.map((area) => (
              <span key={area} className="px-3 py-1.5 bg-violet-50 border border-violet-200 text-violet-800 text-sm rounded-full">
                {area}
              </span>
            ))}
          </div>
        </div>
      </section>

      <GoodbyeBanner title={`Say goodbye to pests in ${s.name}!`} text="Free quotes, no obligation." />
    </>
  );
}
