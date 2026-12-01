"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Phone, Star, Bug, Search, Home, Building2, HardHat, Leaf, Clock, MapPin, FileText, Wrench, ShieldCheck } from "lucide-react";
import QuoteChat from "@/components/QuoteChat";

const services = [
  { Icon: HardHat,   title: "Pre-construction Pest Control", desc: "Termite prevention before construction begins, once the concrete preparation has been finished." },
  { Icon: Search,    title: "Pest Control Inspection",       desc: "We inspect your property, identifying potential pest threats and vulnerabilities."                },
  { Icon: Home,      title: "Residential Pest Control",      desc: "Townhouses, units, apartments, houses, acreages and large estates — pest-free and protected."    },
  { Icon: Building2, title: "Commercial Pest Control",       desc: "Restaurants, cafes, factories, offices, hotels and more — competitive, budget-friendly rates."   },
  { Icon: Bug,       title: "Pests",                         desc: "From bed bugs to rodents, mosquitoes and beyond — tailored solutions for every pest problem."    },
];

// Real Google reviews for Hire A Pestie — copied verbatim from the business's Google listing.
const testimonials = [
  {
    name: "Neelesh Sindhu",
    when: "2 months ago",
    text: "did pest treatment and bird spikes. awesome service, very reasonable pricing. they are doing treatment from last 2 years and no complaints at all. highly recommendable",
  },
  {
    name: "Sindeshni Singh",
    when: "2 months ago",
    text: "Had a dead rat in my roof and called him nearly his closing time and he still came after his work hours to help, he is really friendly and gets the job done. Would recommend 100%. He is really affordable too.",
  },
  {
    name: "Zeny Villabito",
    when: "a month ago",
    text: "I have used HIRE A PESTIE (Rubal) twice now. Highly recommended for excellent and effective service. I wouldn't think twice calling them again in the future.",
  },
  {
    name: "manisha singh",
    when: "2 months ago",
    text: "I recently hired Hire A Pestie for pest control at my home, and I am thoroughly impressed. From the very first contact, their communication was prompt and clear. The technician arrived right on time, was extremely friendly, and took the time to thoroughly inspect the property and explain the targeted treatment plan without rushing. What I appreciated most was their honesty and straightforward, competitive pricing — no hidden fees or unnecessary upselling, just practical solutions that actually work. The results were immediate, and it's a huge relief to have a pest-free home again with total peace of mind. If you need reliable, expert pest management in Melbourne, I cannot recommend Hire A Pestie enough!",
  },
  {
    name: "Linda Kurucu",
    when: "11 months ago",
    text: "This is the 2nd time getting Rubal out to spray around our house. The first time he sprayed we had great results — it lasted nearly a year which is fantastic! And we haven't seen any bugs or spiders in the house until just recently. Rubal is very professional, prompt and efficient. We will definitely be getting him to come back out again next year.",
  },
  {
    name: "Dallin Cheyney",
    when: "9 months ago",
    text: "I have used Hire A Pestie twice now, and I couldn't recommend Rubal enough. He is friendly, professional, and will take the time to explain everything to you, so you feel comfortable. If you've got pest issues, Rubal is the man you want to call to get it sorted out.",
  },
  {
    name: "Asif Ali",
    when: "a year ago",
    text: "Rubal did an amazing job. He explained the whole process clearly, was professional throughout, and handled everything quickly and thoroughly. Very happy with the service and highly recommend him.",
  },
  {
    name: "Dirk Pereira",
    when: "11 months ago",
    text: "Rubal is a fountain of knowledge when it comes to pest control. I've hired so many others over the years, but Rubal is by far THE best I've encountered! He is courteous, thorough in explaining every detail, while considering specific requirements e.g. kid and pet safe treatments. He is transparent about his pricing and respectful with decisions. I'd definitely hire him again and would highly recommend his services.",
  },
  {
    name: "rohan c (Rohan)",
    when: "11 months ago",
    text: "Rubal was awesome. He explained his services and was very thorough. He didn't race through the job and took care in the house. He was very transparent about the work he was doing and took great care as we have a dog.",
  },
];

export default function HomeClient() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [googleReview, setGoogleReview] = useState<{ rating: number; userRatingCount: number; googleMapsUri?: string | null }>({ rating: 5.0, userRatingCount: 98 });
  const heroCtaRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    fetch("/api/reviews")
      .then(r => r.json())
      .then(d => {
        if (typeof d?.rating === "number") setGoogleReview({ rating: d.rating, userRatingCount: d.userRatingCount, googleMapsUri: d.googleMapsUri });
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const el = heroCtaRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setShowStickyBar(!entry.isIntersecting),
      { threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <>
      {/* Hero */}
      <section className="bg-dots pt-14 md:flex md:flex-row md:h-screen md:overflow-hidden">

          {/* Hero video — poster is /hero.jpeg so if the video is slow or fails to load, the photo stays visible */}
          <div
            className="relative w-full h-56 mb-7 select-none overflow-hidden md:w-1/2 md:h-full md:mb-0 md:order-2 bg-cover bg-center"
            style={{ backgroundImage: "url(/hero.jpeg)" }}
          >
            <video
              src="/herovideo.mp4"
              poster="/hero.jpeg"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-label="Hire a Pestie in action"
              onLoadedData={() => setVideoReady(true)}
              onCanPlay={() => setVideoReady(true)}
              onPlaying={() => setVideoReady(true)}
              onError={() => setVideoReady(false)}
              className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500 ${videoReady ? "opacity-100" : "opacity-0"}`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />
          </div>

        <div className="px-5 pb-10 flex flex-col items-center text-center md:w-1/2 md:order-1 md:items-start md:text-left md:px-16 md:justify-center md:overflow-y-auto">

          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border-2 border-ink-900 shadow-[2px_2px_0_0_#1E2328] rounded-full mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" />
            <span className="text-violet-700 text-xs font-semibold tracking-wide">Your Pest Inspection &amp; Control Partner</span>
          </div>

          {/* Heading */}
          <h1 className="font-display font-black text-[1.65rem] md:text-5xl leading-[1.15] text-ink-900 mb-5">
            Pest Control{" "}
            <span className="mark-orange text-violet-700">
              in Melbourne
            </span>
          </h1>

          <p className="text-ink-500 text-sm md:text-base leading-relaxed mb-4 max-w-md">
            Protect your home from pests. We&apos;re so confident in our service that we offer the
            &ldquo;Party-Pooping Pests, Be Gone!&rdquo; guarantee.
          </p>

          {/* Google rating */}
          <a
            href={googleReview.googleMapsUri || "https://www.google.com/search?q=Hire+A+Pestie"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-full shadow-sm hover:border-gray-300 transition-colors mb-6"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden>
              <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.44c-.28 1.48-1.12 2.73-2.39 3.58v2.98h3.86c2.26-2.08 3.58-5.15 3.58-8.8z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.92l-3.86-2.98c-1.07.72-2.45 1.15-4.09 1.15-3.14 0-5.81-2.12-6.76-4.98H1.26v3.12C3.24 21.3 7.31 24 12 24z"/>
              <path fill="#FBBC05" d="M5.24 14.27c-.24-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27V6.61H1.26C.46 8.21 0 10.06 0 12s.46 3.79 1.26 5.39l3.98-3.12z"/>
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.24 2.7 1.26 6.61l3.98 3.12C6.19 6.87 8.86 4.75 12 4.75z"/>
            </svg>
            <span className="font-bold text-ink-900 text-sm">{googleReview.rating.toFixed(1)}</span>
            <div className="flex items-center gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-3.5 h-3.5 ${i < Math.round(googleReview.rating) ? "text-yellow-400 fill-yellow-400" : "text-gray-300 fill-gray-300"}`}
                />
              ))}
            </div>
            <span className="text-ink-500 text-xs">({googleReview.userRatingCount})</span>
          </a>

          {/* Primary CTA */}
          <button
            ref={heroCtaRef}
            onClick={() => setIsChatOpen(true)}
            className="btn-pulse relative flex items-center justify-center gap-2.5 w-full md:max-w-sm py-4 md:py-5 bg-gradient-to-b from-accent-400 to-accent-600 text-white font-bold rounded-full active:scale-[0.98] transition-all duration-200 text-base md:text-lg mb-3 overflow-hidden group "
          >
            <span className="absolute top-0 left-0 right-0 h-1/2 rounded-t-full bg-gradient-to-b from-white/20 to-transparent pointer-events-none" />
            <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-600 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-12 pointer-events-none" />
            <FileText className="w-5 h-5 relative z-10 drop-shadow-sm" />
            <span className="relative z-10 drop-shadow-sm">Get Quotes in Minutes</span>
          </button>

          {/* Secondary CTAs */}
          <div className="flex gap-3 w-full md:max-w-sm mb-8">
            <a
              href="/services"
              className="flex-1 flex items-center justify-center gap-2 py-3.5 border-2 border-violet-600 text-violet-600 font-bold rounded-full hover:bg-violet-50 active:scale-[0.98] transition-all duration-200 text-sm"
            >
              <Wrench className="w-4 h-4" />
              Our Services
            </a>
          </div>

          {/* Trust cards — 2 col */}
          <div className="grid grid-cols-2 gap-3 w-full md:max-w-sm">
            <div className="bg-white border-2 border-ink-900 shadow-card rounded-2xl p-4 flex items-start gap-3 text-left hover:border-violet-100 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-violet-50 border border-violet-100 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4.5 h-4.5 text-violet-600" />
              </div>
              <div>
                <p className="font-bold text-ink-900 text-sm leading-tight">Fully Insured</p>
                <p className="text-ink-400 text-xs mt-0.5">Licensed &amp; insured</p>
              </div>
            </div>
            <div className="bg-white border-2 border-ink-900 shadow-card rounded-2xl p-4 flex items-start gap-3 text-left hover:border-violet-100 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-violet-50 border border-violet-100 flex items-center justify-center shrink-0">
                <Leaf className="w-4.5 h-4.5 text-violet-600" />
              </div>
              <div>
                <p className="font-bold text-ink-900 text-sm leading-tight">Eco-Friendly</p>
                <p className="text-ink-400 text-xs mt-0.5">Residential &amp; commercial</p>
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* Services */}
      <section id="services" className="pt-12 pb-12 bg-white border-y-4 border-ink-900">
        <div className="max-w-7xl mx-auto px-5">
          <p className="text-violet-600 text-sm font-semibold tracking-widest uppercase mb-2">What We Do</p>
          <h2 className="font-display font-bold text-4xl md:text-5xl text-ink-900 mb-2">Our Top Services</h2>
          <p className="text-ink-500 mb-8">Because pest problems need experts like us.</p>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <Link
                key={s.title}
                href="/services"
                className="group p-6 rounded-2xl bg-white border-2 border-ink-900 shadow-card flex flex-col hover:-translate-y-0.5 transition-transform"
              >
                <div className="w-12 h-12 rounded-2xl bg-violet-100 border-2 border-ink-900 flex items-center justify-center mb-4">
                  <s.Icon className="w-6 h-6 text-violet-700" />
                </div>
                <h3 className="font-display font-bold text-xl text-ink-900 mb-2">{s.title}</h3>
                <p className="text-ink-500 text-sm leading-relaxed flex-1">{s.desc}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-violet-700 text-sm font-semibold group-hover:gap-3 transition-all">
                  Learn more <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-12 bg-violet-50">
        <div className="max-w-5xl mx-auto px-5">
          <h2 className="font-display font-bold text-3xl md:text-4xl text-ink-900 text-center mb-8">Pest-free in 3 easy steps</h2>
          <ol className="grid gap-5 md:grid-cols-3">
            {[
              { n: 1, t: "Tell us what's bugging you", d: "Answer a few quick questions — takes about a minute." },
              { n: 2, t: "Get your quote",             d: "See a clear, no-obligation quote straight away."      },
              { n: 3, t: "We take care of it",         d: "Book a time that suits you and we'll handle the rest." },
            ].map((st) => (
              <li key={st.n} className="bg-white border-2 border-ink-900 shadow-card rounded-2xl p-5 flex gap-4 items-start">
                <span className="w-10 h-10 shrink-0 rounded-full bg-accent-500 border-2 border-ink-900 text-white font-display font-bold text-lg flex items-center justify-center">{st.n}</span>
                <div>
                  <p className="font-bold text-ink-900">{st.t}</p>
                  <p className="text-ink-500 text-sm mt-1">{st.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Why Us */}
      <section className="py-14 md:py-20 bg-dots">
        <div className="max-w-7xl mx-auto px-5">

          {/* Intro: text + photo */}
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16 items-center mb-10 md:mb-14">
            <div>
              <p className="text-violet-700 text-xs font-bold tracking-widest uppercase mb-2">Why Choose Us</p>
              <div className="w-10 h-[4px] bg-accent-500 rounded-full mb-5" />
              <h2 className="font-display font-bold text-4xl md:text-5xl text-ink-900 leading-tight mb-5">
                Pest problems,<br />powerful{" "}
                <span className="mark-orange text-violet-700">solutions!</span>
              </h2>
              <p className="text-ink-500 text-base md:text-lg leading-relaxed mb-7 max-w-xl">
                Tired of pests crashing your home and causing chaos? At Hire a Pestie we&apos;ve turned pest control into a piece of cake — zero hassle, maximum fun, and innovative prevention so pests don&apos;t come back.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => setIsChatOpen(true)}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-accent-500 text-white font-bold rounded-full text-sm"
                >
                  <FileText className="w-4 h-4" /> Get a Free Quote
                </button>
                <a
                  href="tel:0448163783"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-white border-2 border-ink-900 text-ink-900 font-semibold rounded-full text-sm hover:bg-violet-50 transition-colors"
                >
                  <Phone className="w-4 h-4" /> 0448 163 783
                </a>
              </div>
            </div>

            <div className="relative aspect-[16/11] rounded-3xl overflow-hidden border-2 border-ink-900 shadow-card-lg">
              <Image
                src="/service-residential.jpg"
                alt="Hire a Pestie technician treating a family home"
                fill
                className="object-cover"
                sizes="(min-width: 1024px) 50vw, 100vw"
              />
              <div className="absolute bottom-4 left-4 right-4 sm:right-auto bg-white border-2 border-ink-900 rounded-2xl px-4 py-3 shadow-[3px_3px_0_0_#1E2328] flex items-center gap-3">
                <span className="w-10 h-10 shrink-0 rounded-full bg-violet-400 border-2 border-ink-900 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-navy-900" />
                </span>
                <span className="leading-tight">
                  <span className="block font-display font-bold text-ink-900 text-sm">&ldquo;Party-Pooping Pests, Be Gone!&rdquo;</span>
                  <span className="block text-ink-500 text-xs">Our service guarantee</span>
                </span>
              </div>
            </div>
          </div>

          {/* Feature cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { Icon: FileText,    title: "Free quotes",              sub: "No obligation. Fast and easy to book."      },
              { Icon: Leaf,        title: "Eco-friendly",             sub: "Safer solutions for your family and pets."  },
              { Icon: ShieldCheck, title: "Licensed & fully insured", sub: "Your property is in safe hands."            },
              { Icon: Clock,       title: "24/7 availability",        sub: "We work around your schedule."              },
              { Icon: MapPin,      title: "Melbourne, Geelong, Bendigo & Ballarat", sub: "Residential and commercial spaces." },
            ].map(({ Icon, title, sub }, i) => (
              <div
                key={title}
                className={`bg-white border-2 border-ink-900 rounded-2xl p-5 shadow-card flex flex-col items-start hover:-translate-y-0.5 transition-transform ${i === 4 ? "sm:col-span-2 lg:col-span-1" : ""}`}
              >
                <div className="w-12 h-12 rounded-xl bg-violet-100 border-2 border-ink-900 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-violet-700" />
                </div>
                <p className="font-display font-bold text-ink-900 text-base leading-snug mb-1">{title}</p>
                <p className="text-ink-500 text-sm leading-relaxed">{sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-5">
          <p className="text-violet-600 text-xs font-bold tracking-widest uppercase mb-2">Testimonials</p>
          <div className="w-8 h-[3px] bg-accent-500 rounded-full mb-5" />
          <h2 className="font-display font-black text-3xl md:text-4xl text-ink-900 mb-6">What our customers say</h2>
        </div>

        {/* Scrolls right-to-left; the list is doubled so the loop is seamless. Hover to pause. */}
        <div className="marquee overflow-hidden py-3">
          <div className="marquee-track flex w-max">
            {[...testimonials, ...testimonials].map((t, idx) => {
              const initial = t.name.charAt(0).toUpperCase();
              return (
                <figure
                  key={`${t.name}-${idx}`}
                  aria-hidden={idx >= testimonials.length}
                  className="w-[18.5rem] md:w-80 flex-none mr-5 bg-white border-2 border-ink-900 shadow-card rounded-2xl p-5 relative"
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5 absolute top-4 right-4" aria-label="Google review">
                    <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.44c-.28 1.48-1.12 2.73-2.39 3.58v2.98h3.86c2.26-2.08 3.58-5.15 3.58-8.8z"/>
                    <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.92l-3.86-2.98c-1.07.72-2.45 1.15-4.09 1.15-3.14 0-5.81-2.12-6.76-4.98H1.26v3.12C3.24 21.3 7.31 24 12 24z"/>
                    <path fill="#FBBC05" d="M5.24 14.27c-.24-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27V6.61H1.26C.46 8.21 0 10.06 0 12s.46 3.79 1.26 5.39l3.98-3.12z"/>
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.24 2.7 1.26 6.61l3.98 3.12C6.19 6.87 8.86 4.75 12 4.75z"/>
                  </svg>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-violet-100 border-2 border-ink-900 flex items-center justify-center font-bold text-violet-700 text-sm shrink-0">
                      {initial}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-ink-900 text-sm truncate">{t.name}</p>
                      <p className="text-ink-400 text-xs">{t.when}</p>
                    </div>
                  </div>
                  <div className="flex gap-0.5 mb-2">
                    {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />)}
                  </div>
                  <blockquote className="text-ink-700 text-sm leading-relaxed">&ldquo;{t.text}&rdquo;</blockquote>
                </figure>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="pt-16 pb-14 bg-navy-800 border-t-4 border-violet-400 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-400 rounded-full opacity-20 translate-x-1/2 -translate-y-1/2 pointer-events-none" />
        <div className="max-w-3xl mx-auto px-6 text-center relative z-10">
          <h2 className="font-display font-black text-4xl md:text-5xl text-white mb-4">
            Ready to evict the uninvited guests?
          </h2>
          <p className="text-white/60 text-lg mb-10">
            Don&apos;t let pests ruin your party! Get a quote in minutes or call us now.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => setIsChatOpen(true)}
              className="px-8 py-4 bg-accent-500 text-white font-bold rounded-xl text-sm hover:bg-accent-600 transition-colors"
            >
              Get a Free Quote
            </button>
            <a
              href="tel:0448163783"
              className="inline-flex items-center gap-2 px-8 py-4 border border-white/20 text-white font-semibold rounded-xl text-sm hover:border-white/50 transition-colors"
            >
              <Phone className="w-4 h-4" />
              Call Now
            </a>
          </div>
        </div>
      </section>

      {/* Mobile sticky action bar — only after the hero CTA has scrolled out of view */}
      {!isChatOpen && showStickyBar && (
        <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t-4 border-violet-400 px-3 py-2.5 flex gap-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
          <a href="tel:0448163783" className="flex-1 flex items-center justify-center gap-2 py-3 rounded-full border-2 border-ink-900 font-bold text-sm text-ink-900 bg-white">
            <Phone className="w-4 h-4" /> Call Now
          </a>
          <button onClick={() => setIsChatOpen(true)} className="flex-[1.4] flex items-center justify-center gap-2 py-3 rounded-full bg-accent-500 text-white font-bold text-sm">
            <FileText className="w-4 h-4" /> Get a Quote
          </button>
        </div>
      )}
      {showStickyBar && <div className="md:hidden h-20" aria-hidden />}

      {/* AI Quote Chat Modal */}
      <QuoteChat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </>
  );
}
