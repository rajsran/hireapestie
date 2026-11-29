import type { Metadata } from "next";
import ProjectsClient from './ProjectsClient';
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";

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
    <div className="pt-20">
      <BreadcrumbJsonLd trail={[{ name: "Projects", path: "/projects" }]} />
      <ProjectsClient />
    </div>
  );
}
