"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowRight, Star, Leaf, ShieldCheck, Users, CalendarDays } from "lucide-react";
import QuoteChat from "@/components/QuoteChat";
import { HeroWave, PestStrip, SectionTitle, pests } from "@/components/brand";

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
  const [googleReview, setGoogleReview] = useState<{ rating: number; userRatingCount: number; googleMapsUri?: string | null }>({ rating: 5.0, userRatingCount: 98 });

  useEffect(() => {
    fetch("/api/reviews")
      .then(r => r.json())
      .then(d => {
        if (typeof d?.rating === "number") setGoogleReview({ rating: d.rating, userRatingCount: d.userRatingCount, googleMapsUri: d.googleMapsUri });
      })
      .catch(() => {});
  }, []);

  return (
    <>
      {/* Hero — van on the right, message on the left, at every screen size */}
      <section className="relative overflow-hidden bg-navy-900 pt-[68px] md:pt-[76px]">
        {/* Sliver of sky behind the see-through header */}
        <div className="absolute inset-x-0 top-0 h-[68px] md:h-[76px] bg-[url(/hero-van-home.jpg)] bg-cover bg-top" aria-hidden />
        <div className="absolute inset-x-0 top-[68px] bottom-0 md:top-[76px]">
          {/* Phones use a taller crop so the whole van stays visible beside the text */}
          <Image
            src="/hero-van-mobile.jpg"
            alt="The Hire a Pestie van parked outside a family home"
            fill
            priority
            sizes="100vw"
            quality={90}
            className="object-cover object-top md:hidden"
          />
          <Image
            src="/hero-van-home.jpg"
            alt="The Hire a Pestie van parked outside a family home"
            fill
            priority
            sizes="100vw"
            quality={90}
            className="hidden object-cover object-center md:block"
          />
          <div className="absolute inset-0 bg-[linear-gradient(100deg,rgba(4,30,10,0.94)_0%,rgba(4,30,10,0.75)_32%,rgba(4,30,10,0.12)_58%,transparent_75%)]" aria-hidden />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#04200a]/80 to-transparent md:hidden" aria-hidden />
        </div>

        <div className="hero-stagger relative max-w-7xl mx-auto px-[5vw] md:px-5 pt-[5vw] pb-12 md:pt-20 md:pb-28 md:min-h-[620px] flex flex-col justify-center items-start">
          <h1 className="font-display font-extrabold text-white text-[clamp(1.7rem,7.8vw,3rem)] md:text-6xl leading-[1.14] drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]">
            Professional<br />Pest Control<br />
            <span className="relative inline-block text-violet-400 pb-2">
              in Melbourne
              <svg viewBox="0 0 300 14" preserveAspectRatio="none" className="absolute left-0 -bottom-0.5 w-full h-2.5 md:h-3.5 text-violet-400" aria-hidden>
                <path d="M2 12C70 5 170 1 298 3C210 6 110 9 2 12Z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
              </svg>
            </span>
          </h1>
          <p className="mt-3 md:mt-6 mb-5 md:mb-6 text-white font-medium md:font-normal text-[clamp(0.74rem,3.3vw,1rem)] md:text-lg leading-relaxed max-w-[54%] md:max-w-md drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
            Protect your home from pests. We&apos;re so confident in our service that we offer the
            &ldquo;Party-Pooping Pests, Be Gone!&rdquo; guarantee.
          </p>
          <button
            onClick={() => setIsChatOpen(true)}
            className="btn-pulse flex items-center justify-center gap-2 md:gap-3 px-5 md:px-8 py-3 md:py-5 rounded-full bg-accent-500 text-white font-bold text-[clamp(0.85rem,3.8vw,1.1rem)] md:text-xl border-2 border-white/40 whitespace-nowrap"
          >
            <CalendarDays className="w-5 h-5 md:w-6 md:h-6" /> Get Quotes in Minutes <ArrowRight className="w-4 h-4 md:w-5 md:h-5" />
          </button>
          {/* Google rating */}
          <a
            href={googleReview.googleMapsUri || "https://www.google.com/search?q=Hire+A+Pestie"}
            target="_blank"
            rel="noopener noreferrer"
            className="self-center md:self-start inline-flex items-center gap-2 mt-4 md:px-4 md:py-2 md:rounded-full md:bg-black/35 md:backdrop-blur-sm drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden>
              <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.44c-.28 1.48-1.12 2.73-2.39 3.58v2.98h3.86c2.26-2.08 3.58-5.15 3.58-8.8z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.92l-3.86-2.98c-1.07.72-2.45 1.15-4.09 1.15-3.14 0-5.81-2.12-6.76-4.98H1.26v3.12C3.24 21.3 7.31 24 12 24z"/>
              <path fill="#FBBC05" d="M5.24 14.27c-.24-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27V6.61H1.26C.46 8.21 0 10.06 0 12s.46 3.79 1.26 5.39l3.98-3.12z"/>
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.24 2.7 1.26 6.61l3.98 3.12C6.19 6.87 8.86 4.75 12 4.75z"/>
            </svg>
            <span className="font-bold text-white text-base">{googleReview.rating.toFixed(1)}</span>
            <div className="flex items-center gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-3.5 h-3.5 ${i < Math.round(googleReview.rating) ? "text-yellow-400 fill-yellow-400" : "text-white/40 fill-white/40"}`}
                />
              ))}
            </div>
            <span className="text-white/90 text-xs sm:text-sm">({googleReview.userRatingCount} Google Reviews)</span>
          </a>

        </div>

        <HeroWave />
      </section>

      <PestStrip />

      {/* Why choose us */}
      <section className="bg-white py-10 md:py-16">
        <div className="max-w-5xl mx-auto px-4">
          <SectionTitle>Why Choose Hire-a-Pestie?</SectionTitle>
          <div className="grid grid-cols-3 divide-x-2 divide-violet-100">
            {[
              { Icon: ShieldCheck, title: "Quality Service",  text: "Safe & effective pest control solutions." },
              { Icon: Users,       title: "Experienced Team", text: "Local experts you can trust." },
              { Icon: Leaf,        title: "Eco-Friendly",     text: "Environmentally responsible options." },
            ].map(({ Icon, title, text }) => (
              <div key={title} className="flex flex-col items-center text-center px-2 md:px-8">
                <Icon className="w-11 h-11 md:w-16 md:h-16 text-violet-600 mb-3" strokeWidth={1.8} />
                <h3 className="font-display font-bold text-ink-900 text-xs sm:text-base md:text-xl mb-1">{title}</h3>
                <p className="text-ink-500 text-[11px] sm:text-sm md:text-base leading-snug max-w-[15rem]">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Say goodbye banner */}
      <section className="bg-white pb-10 md:pb-16">
        <div className="max-w-5xl mx-auto px-4">
          <div className="rounded-2xl md:rounded-3xl bg-gradient-to-r from-navy-900 to-navy-700 p-5 md:p-8 flex flex-col sm:flex-row items-center gap-4 md:gap-7 text-center sm:text-left shadow-card-lg">
            <svg viewBox="0 0 64 56" className="w-20 h-16 md:w-28 md:h-24 shrink-0 text-violet-400" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M4 28L32 5l28 23M12 24v27h40V24M27 51V37h10v14" />
            </svg>
            <div className="flex-1">
              <h2 className="font-display font-bold text-white text-2xl md:text-3xl">Say Goodbye to Pests!</h2>
              <p className="text-white/85 text-sm md:text-base mt-1">Get a free quote today and enjoy a pest-free home.</p>
            </div>
            <button
              onClick={() => setIsChatOpen(true)}
              className="shrink-0 inline-flex items-center justify-center gap-2 w-full sm:w-auto px-7 py-3.5 rounded-full bg-accent-500 text-white font-bold text-sm md:text-base"
            >
              Request a Quote <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Our services */}
      <section id="services" className="bg-white pb-10 md:pb-16">
        <div className="max-w-5xl mx-auto px-4">
          <SectionTitle>Our Services</SectionTitle>
          <div className="grid grid-cols-2 gap-3 md:gap-5">
            {pests.map((p) => (
              <Link
                key={p.name}
                href="/services#pests"
                className="group relative block aspect-[3/2] md:aspect-[2/1] overflow-hidden rounded-2xl shadow-card"
              >
                <Image src={p.image} alt={p.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" sizes="(min-width: 768px) 500px, 50vw" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                <span className="absolute bottom-3 left-3 md:bottom-4 md:left-5 font-display font-bold text-white text-sm md:text-xl">{p.name}</span>
                <span className="absolute bottom-2 right-2 md:bottom-3 md:right-4 w-8 h-8 md:w-11 md:h-11 rounded-full bg-white text-violet-700 flex items-center justify-center">
                  <ArrowRight className="w-4 h-4 md:w-5 md:h-5" />
                </span>
              </Link>
            ))}
          </div>
          <p className="text-center mt-6">
            <Link href="/services" className="inline-flex items-center gap-1.5 font-semibold text-violet-700 hover:underline">
              View all services <ArrowRight className="w-4 h-4" />
            </Link>
          </p>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-12 bg-violet-50">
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
                  className="w-[18.5rem] md:w-80 flex-none mr-5 bg-white border border-violet-100 shadow-card rounded-2xl p-5 relative"
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5 absolute top-4 right-4" aria-label="Google review">
                    <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.44c-.28 1.48-1.12 2.73-2.39 3.58v2.98h3.86c2.26-2.08 3.58-5.15 3.58-8.8z"/>
                    <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.92l-3.86-2.98c-1.07.72-2.45 1.15-4.09 1.15-3.14 0-5.81-2.12-6.76-4.98H1.26v3.12C3.24 21.3 7.31 24 12 24z"/>
                    <path fill="#FBBC05" d="M5.24 14.27c-.24-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27V6.61H1.26C.46 8.21 0 10.06 0 12s.46 3.79 1.26 5.39l3.98-3.12z"/>
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.24 2.7 1.26 6.61l3.98 3.12C6.19 6.87 8.86 4.75 12 4.75z"/>
                  </svg>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-violet-100 border border-violet-100 flex items-center justify-center font-bold text-violet-700 text-sm shrink-0">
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

      {/* AI Quote Chat Modal */}
      <QuoteChat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </>
  );
}
