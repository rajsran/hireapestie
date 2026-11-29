import type { Metadata } from "next";
import Link from "next/link";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";

const TITLE = "Gallery | Pest Control Jobs & Results Across Melbourne";
const DESC =
  "Photos from real pest control, termite treatment and inspection jobs completed by Hire a Pestie across Melbourne and Victoria.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  keywords: [
    "pest control gallery Melbourne",
    "termite treatment photos Melbourne",
    "pest control before after Melbourne",
    "hire a pestie gallery",
  ],
  openGraph: {
    title: TITLE,
    description: DESC,
    url: "https://hireapestie.com.au/gallery",
  },
  alternates: { canonical: "https://hireapestie.com.au/gallery" },
};

export default function GalleryPage() {
  return (
    <>
      <BreadcrumbJsonLd trail={[{ name: "Gallery", path: "/gallery" }]} />

      {/* Header */}
      <section className="pt-32 pb-16 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-violet-600 text-sm font-semibold tracking-widest uppercase mb-3">Our Work</p>
          <h1 className="font-display font-black text-5xl md:text-6xl text-ink-900 mb-4">Gallery</h1>
          <p className="text-ink-500 text-lg max-w-2xl">
            A selection of completed pest control and inspection jobs from across Melbourne and Victoria. Real work, real results.
          </p>
        </div>
      </section>

      {/* Empty state */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-ink-400 text-base mb-6">Photos coming soon. Check back after your next job!</p>
          <Link
            href="/contact"
            className="px-8 py-4 bg-accent-500 text-white font-semibold rounded-xl text-sm shadow-[0_4px_20px_rgba(245,138,31,0.35)] hover:bg-accent-600 transition-colors"
          >
            Get a Free Quote
          </Link>
        </div>
      </section>
    </>
  );
}
