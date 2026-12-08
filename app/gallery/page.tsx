import type { Metadata } from "next";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import { PageHero, PestStrip, GoodbyeBanner } from "@/components/brand";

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

      <PageHero
        eyebrow="Our Work"
        title="Our"
        accent="Gallery"
        text="Pest control and inspection jobs from across Melbourne and Victoria."
        image="/service-commercial.jpg"
      />
      <section className="bg-white pt-10">
        <p className="text-center text-ink-500 px-5 mb-6">Photos coming soon.</p>
        <PestStrip />
      </section>
      <GoodbyeBanner />
    </>
  );
}
