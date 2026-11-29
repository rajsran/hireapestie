import type { Metadata } from "next";
import HomeClient from "./HomeClient";

const TITLE = "Pest Control Melbourne, Geelong, Bendigo & Ballarat | Hire a Pestie";
const DESC =
  "Fast, eco-friendly pest inspection and control across Melbourne, Geelong, Bendigo and Ballarat. Licensed, fully insured and family-safe. Get a free quote in minutes — call 0448 163 783.";
const URL = "https://hireapestie.com.au";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  keywords: [
    "pest control Melbourne",
    "pest inspection Melbourne",
    "termite treatment Melbourne",
    "rodent control Melbourne",
    "bed bug treatment Melbourne",
    "pre-construction pest control",
    "pest control Geelong",
    "pest control Bendigo",
    "pest control Ballarat",
    "eco-friendly pest control",
  ],
  openGraph: {
    type: "website",
    url: URL,
    title: TITLE,
    description: DESC,
    images: [{ url: "/hero.jpeg", width: 1536, height: 1024, alt: "Hire a Pestie — Pest Control Melbourne" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESC,
    images: ["/hero.jpeg"],
  },
  alternates: { canonical: URL },
};

export default function HomePage() {
  return <HomeClient />;
}
