import type { Metadata } from "next";
import PestControlQuoteClient from "./PestControlQuoteClient";

export const metadata: Metadata = {
  title: "General Pest Control Quote — Melbourne | Hire A Pestie",
  description:
    "Instant online quote for general pest control in Melbourne. Cockroaches, ants, spiders, silverfish & more. Licensed, insured, eco-friendly. Call 0448 163 783.",
  robots: { index: false, follow: false },
  alternates: { canonical: "https://hireapestie.com.au/pest-control-quote" },
};

export default function Page() {
  return <PestControlQuoteClient />;
}
