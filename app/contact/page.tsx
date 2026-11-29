import type { Metadata } from "next";
import ContactClient from "./ContactClient";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";

const TITLE = "Contact Hire a Pestie | Pest Control Melbourne, Geelong, Bendigo & Ballarat";
const DESC =
  "Get in touch with Hire a Pestie for fast, eco-friendly pest control. Call 0448 163 783 or request a free quote online. Servicing Melbourne, Geelong, Bendigo and Ballarat.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  openGraph: {
    title: TITLE,
    description: DESC,
    url: "https://hireapestie.com.au/contact",
  },
  alternates: { canonical: "https://hireapestie.com.au/contact" },
};

export default function ContactPage() {
  return (
    <>
      <BreadcrumbJsonLd trail={[{ name: "Contact", path: "/contact" }]} />
      <ContactClient />
    </>
  );
}
