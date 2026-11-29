import type { Metadata } from "next";
import ServicesClient from "./ServicesClient";

const BASE = "https://hireapestie.com.au";
const TITLE = "Pest Control Services Melbourne | Residential, Commercial, Inspections & Pre-construction";
const DESC =
  "Hire a Pestie offers pre-construction pest control, pest inspections, residential and commercial pest control across Melbourne, Geelong, Bendigo and Ballarat. Eco-friendly, licensed and fully insured. Get a free quote.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  keywords: [
    "pest control Melbourne",
    "pre-construction pest control Melbourne",
    "pest inspection Melbourne",
    "residential pest control Melbourne",
    "commercial pest control Melbourne",
    "termite prevention Melbourne",
    "bed bug and rodent control",
  ],
  openGraph: {
    title: TITLE,
    description: DESC,
    url: `${BASE}/services`,
  },
  alternates: { canonical: `${BASE}/services` },
};

const SERVICES = [
  {
    name: "Pre-construction Pest Control",
    description:
      "Termite prevention before construction, carried out once concrete preparation is complete. Creates a physical and chemical defence barrier to stop termites infiltrating new builds.",
  },
  {
    name: "Pest Control Inspection",
    description:
      "Thorough property inspection by licensed technicians to identify pest threats and structural vulnerabilities before they escalate.",
  },
  {
    name: "Residential Pest Control",
    description:
      "Pest treatment for townhouses, units, apartments, single and double-storey houses, acreages, large estates and farmlands.",
  },
  {
    name: "Commercial Pest Control",
    description:
      "Tailored pest programs for restaurants, cafes, factories, shopping malls, offices, petrol stations, hotels, motels and airports at competitive rates.",
  },
  {
    name: "General Pest Treatment",
    description:
      "Targeted treatments for bed bugs, cockroaches, rodents, ants, spiders, mosquitoes and more — eco-friendly, family and pet-safe.",
  },
];

export default function ServicesPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: BASE },
          { "@type": "ListItem", position: 2, name: "Services", item: `${BASE}/services` },
        ],
      },
      ...SERVICES.map((s) => ({
        "@type": "Service",
        name: s.name,
        description: s.description,
        serviceType: s.name,
        provider: { "@id": `${BASE}/#business` },
        areaServed: [
          { "@type": "City", name: "Melbourne" },
          { "@type": "City", name: "Geelong" },
          { "@type": "City", name: "Bendigo" },
          { "@type": "City", name: "Ballarat" },
        ],
      })),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ServicesClient />
    </>
  );
}
