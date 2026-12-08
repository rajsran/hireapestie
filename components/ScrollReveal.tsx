"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// What fades up as it scrolls into view. Works on every page without per-page markup.
const SELECTOR = [
  "section h2",
  "section .grid > *",
  "section .shadow-card",
  "section .shadow-card-lg",
  "section figure:not(.marquee figure)",
  "article > div > *",
  "form fieldset",
  "main ul > li",
  "footer .grid > *",
].join(",");

/**
 * Fade-up on scroll using the Web Animations API. Nothing is hidden up-front,
 * so content can never get stuck invisible if a script fails.
 */
export default function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window) || !Element.prototype.animate) return;

    const seen = new WeakSet<Element>();

    const io = new IntersectionObserver(
      (entries) => {
        let order = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          io.unobserve(entry.target);
          (entry.target as HTMLElement).animate(
            [
              { opacity: 0, transform: "translateY(28px) scale(0.98)" },
              { opacity: 1, transform: "translateY(0) scale(1)" },
            ],
            {
              duration: 600,
              delay: Math.min(order++, 6) * 90, // stagger items that appear together
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              fill: "backwards",
            },
          );
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" },
    );

    const scan = () => {
      document.querySelectorAll(SELECTOR).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        // Leave pop-ups, the menu and the scrolling testimonials alone.
        if (el.closest(".fixed, .marquee")) return;
        io.observe(el);
      });
    };

    scan();
    // Pick up content that arrives later (e.g. projects loaded from the server).
    let queued = 0;
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(queued);
      queued = requestAnimationFrame(scan);
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(queued);
      mo.disconnect();
      io.disconnect();
    };
  }, [pathname]);

  return null;
}
