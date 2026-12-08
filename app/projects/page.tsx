import type { Metadata } from "next";
import ProjectsClient from './ProjectsClient';
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import { PageHero, GoodbyeBanner } from "@/components/brand";

const TITLE = "Projects | Real Pest Control Jobs Across Melbourne & Victoria";
const DESC =
  "Browse real pest control, termite treatment and inspection jobs completed by Hire a Pestie across Melbourne, Geelong, Bendigo and Ballarat.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  keywords: [
    "pest control projects Melbourne",
    "termite treatment Melbourne",
    "pest inspection case studies",
    "residential pest control jobs Melbourne",
    "commercial pest control portfolio",
  ],
  openGraph: {
    title: TITLE,
    description: DESC,
    url: "https://hireapestie.com.au/projects",
  },
  alternates: { canonical: "https://hireapestie.com.au/projects" },
};

export default function ProjectsPage() {
  return (
    <>
      <BreadcrumbJsonLd trail={[{ name: "Projects", path: "/projects" }]} />
      <PageHero
        eyebrow="Portfolio"
        title="Our"
        accent="Projects"
        text="Real work by Hire a Pestie — pest control and inspections across Melbourne, Geelong, Bendigo and Ballarat."
        image="/service-preconstruction.jpg"
      />
      <ProjectsClient />
      <GoodbyeBanner />
    </>
  );
}
