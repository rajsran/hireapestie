"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, Phone, Mail, ChevronRight, MapPin, Home, Bug, Info, BookOpen, HelpCircle } from "lucide-react";

const links = [
  { href: "/", label: "Home", Icon: Home },
  { href: "/services", label: "Services", Icon: Bug },
  { href: "/about", label: "About", Icon: Info },
  { href: "/blog", label: "Blog", Icon: BookOpen },
  { href: "/faq", label: "FAQ", Icon: HelpCircle },
  { href: "/contact", label: "Contact", Icon: Mail },
];

const PHONE_HREF = "tel:0448163783";
const PHONE_TEXT = "0448 163 783";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(href + "/"));

  // Close the menu whenever the page changes.
  useEffect(() => { setOpen(false); }, [pathname]);

  // Subtle shadow once the page is scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // While the mobile menu is open: Escape closes it and the page behind doesn't scroll.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <>
      <nav
        aria-label="Main"
        className={`fixed top-0 left-0 right-0 z-50 bg-white border-b-4 border-violet-400 transition-shadow ${scrolled || open ? "shadow-[0_4px_0_0_rgba(30,35,40,0.08)]" : ""}`}
      >
        {/* ── Desktop bar ── */}
        <div className="hidden md:flex max-w-7xl mx-auto px-4 py-2.5 items-center justify-between gap-6">
          <Link href="/" className="flex items-center shrink-0" aria-label="Hire a Pestie — home">
            <Image src="/logo.png" alt="Hire a Pestie" width={160} height={48} className="h-12 w-auto object-contain" priority />
          </Link>
          <div className="flex items-center gap-1 lg:gap-2">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={`px-3 py-2 rounded-full text-sm font-semibold tracking-wide transition-colors ${
                  isActive(l.href)
                    ? "bg-violet-50 text-violet-700 underline underline-offset-8 decoration-4 decoration-accent-500"
                    : "text-ink-700 hover:bg-violet-50 hover:text-violet-700"
                }`}
              >
                {l.label}
              </Link>
            ))}
            <a href={PHONE_HREF} className="ml-2 flex items-center gap-2 px-5 py-2.5 rounded-full bg-accent-500 text-white font-bold text-sm">
              <Phone className="w-4 h-4" /> {PHONE_TEXT}
            </a>
          </div>
        </div>

        {/* ── Mobile bar ── */}
        <div className="md:hidden flex items-center px-3 py-2 gap-2">
          <button
            className="flex items-center justify-center shrink-0 w-11 h-11 -ml-1 rounded-full hover:bg-violet-50 active:bg-violet-100"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <X className="w-7 h-7 text-ink-900" /> : <Menu className="w-7 h-7 text-ink-900" />}
          </button>

          <Link href="/" className="flex-1 flex items-center justify-center" aria-label="Hire a Pestie — home">
            <Image src="/logo.png" alt="Hire a Pestie" width={120} height={40} className="h-10 w-auto object-contain" priority />
          </Link>

          <a
            href={PHONE_HREF}
            aria-label={`Call us on ${PHONE_TEXT}`}
            className="shrink-0 flex items-center justify-center w-11 h-11 rounded-full bg-accent-500 text-white"
          >
            <Phone className="w-5 h-5" />
          </a>
        </div>
      </nav>

      {/* ── Mobile menu ── */}
      {open && (
        <div className="md:hidden fixed inset-0 z-40" id="mobile-menu">
          <button className="absolute inset-0 bg-ink-900/50" onClick={() => setOpen(false)} aria-label="Close menu" tabIndex={-1} />
          <div className="absolute top-[60px] left-0 right-0 max-h-[calc(100dvh-60px)] overflow-y-auto bg-white border-b-4 border-ink-900 rounded-b-3xl pt-2 pb-5 px-4">
            <ul>
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={isActive(l.href) ? "page" : undefined}
                    className={`flex items-center justify-between min-h-[52px] px-3 rounded-xl text-lg font-display font-bold border-b border-violet-100 ${
                      isActive(l.href) ? "text-violet-700 bg-violet-50" : "text-ink-900"
                    }`}
                  >
                    {l.label}
                    <ChevronRight className={`w-5 h-5 ${isActive(l.href) ? "text-accent-500" : "text-ink-300"}`} />
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-col gap-2.5">
              <a href={PHONE_HREF} className="flex items-center justify-center gap-2 min-h-[52px] rounded-full bg-accent-500 text-white font-bold text-base">
                <Phone className="w-5 h-5" /> Call {PHONE_TEXT}
              </a>
              <a
                href="mailto:info@hireapestie.com.au"
                className="flex items-center justify-center gap-2 min-h-[48px] rounded-full bg-white border-2 border-ink-900 text-ink-900 font-semibold text-sm"
              >
                <Mail className="w-4 h-4" /> info@hireapestie.com.au
              </a>
              <p className="flex items-center justify-center gap-1.5 text-xs text-ink-500 pt-1">
                <MapPin className="w-3.5 h-3.5 text-violet-600" /> Melbourne · Geelong · Bendigo · Ballarat
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
