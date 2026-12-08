"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Phone, Mail, ChevronRight, MapPin, Home, Bug, Info, BookOpen, HelpCircle } from "lucide-react";
import { BrandLogo } from "@/components/brand";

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
        className={`header-sky fixed top-0 left-0 right-0 z-50 transition-shadow ${scrolled || open ? "shadow-card" : ""}`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-4 h-[68px] md:h-[76px] flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2 min-w-0" aria-label="Hire a Pestie — home">
            <BrandLogo />
          </Link>

          {/* Desktop links */}
          <div className="hidden lg:flex items-center gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={`px-3 py-2 rounded-full text-sm font-semibold transition-colors ${
                  isActive(l.href)
                    ? "text-violet-700 underline underline-offset-8 decoration-[3px] decoration-violet-400"
                    : "text-ink-900 hover:bg-white/70 hover:text-violet-700"
                }`}
              >
                {l.label}
              </Link>
            ))}
            <a href={PHONE_HREF} className="ml-3 flex items-center gap-2 px-5 py-2.5 rounded-full bg-accent-500 text-white font-bold text-sm">
              <Phone className="w-4 h-4" /> {PHONE_TEXT}
            </a>
          </div>

          {/* Phone / tablet: call + menu */}
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <a
              href={PHONE_HREF}
              aria-label={`Call us on ${PHONE_TEXT}`}
              className="flex items-center justify-center w-[52px] h-[52px] rounded-full bg-accent-500 text-white"
            >
              <Phone className="w-6 h-6 fill-white" />
            </a>
            <button
              className="flex items-center justify-center w-11 h-11 rounded-full text-ink-900 hover:bg-white/70"
              onClick={() => setOpen(!open)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              {open ? <X className="w-10 h-10" strokeWidth={2.6} /> : <Menu className="w-10 h-10" strokeWidth={2.6} />}
            </button>
          </div>
        </div>
      </nav>

      {/* ── Mobile menu ── */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-40" id="mobile-menu">
          <button className="absolute inset-0 bg-ink-900/50" onClick={() => setOpen(false)} aria-label="Close menu" tabIndex={-1} />
          <div className="absolute top-[68px] md:top-[76px] left-0 right-0 max-h-[calc(100dvh-76px)] overflow-y-auto bg-white border-b border-violet-100 rounded-b-3xl pt-2 pb-5 px-4">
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
                className="flex items-center justify-center gap-2 min-h-[48px] rounded-full bg-white border border-violet-100 text-ink-900 font-semibold text-sm"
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
