"use client";

import { Phone, MapPin, Clock, Mail } from "lucide-react";
import { PageHero, PestStrip, SectionTitle, GoodbyeBanner } from "@/components/brand";

const details = [
  { Icon: Phone,  label: "Phone",          main: "0448 163 783",            sub: "Tap to call us",               href: "tel:0448163783" },
  { Icon: Mail,   label: "Email",          main: "info@hireapestie.com.au", sub: "Send us your enquiry",         href: "mailto:info@hireapestie.com.au" },
  { Icon: MapPin, label: "Address",        main: "Bonnie Brook VIC 3335",   sub: "Servicing all Melbourne suburbs" },
  { Icon: Clock,  label: "Business Hours", main: "Monday – Friday",         sub: "8:00 am – 4:00 pm" },
];

export default function ContactClient() {
  return (
    <>
      <PageHero
        eyebrow="Get In Touch"
        title="Contact"
        accent="Hire a Pestie"
        text="Ready for a free quote? Give us a call or send us a message and we'll get back to you fast."
        image="/hero-van-home.jpg"
      />

      <section className="bg-white pt-8 md:pt-12">
        <div className="max-w-5xl mx-auto px-4">
          <SectionTitle>Contact Details</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {details.map(({ Icon, label, main, sub, href }) => {
              const body = (
                <>
                  <span className="w-16 h-16 rounded-full bg-violet-50 flex items-center justify-center mb-3">
                    <Icon className="w-8 h-8 text-violet-600" />
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-ink-300">{label}</span>
                  <span className="font-display font-bold text-ink-900 text-sm mt-1 break-all">{main}</span>
                  <span className="text-ink-500 text-sm mt-0.5">{sub}</span>
                </>
              );
              const cls = "flex flex-col items-center text-center rounded-2xl border border-violet-100 bg-white p-6 shadow-card";
              return href ? (
                <a key={label} href={href} className={`${cls} hover:-translate-y-0.5 transition-transform`}>{body}</a>
              ) : (
                <div key={label} className={cls}>{body}</div>
              );
            })}
          </div>
        </div>
      </section>

      <div className="pt-6"><PestStrip /></div>
      <GoodbyeBanner />
    </>
  );
}
