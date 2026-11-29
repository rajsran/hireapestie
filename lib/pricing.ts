export interface QuoteLineItem {
  description: string;
  price: string;
}

export interface QuoteLead {
  service?: string;
  // Pest control fields
  bedrooms?: string;        // "1–2" | "3" | "4" | "5+"
  type?: string;            // property type: "House" | "Unit / Apartment" | "Townhouse"
  propertySize?: string;
  serviceDetail?: string;
  postcode?: string;
  suburb?: string;
  levels?: string;
  panels?: string;
  roofType?: string;
  size?: string;
  timeline?: string;
  name?: string;
  email?: string;
  phone?: string;
  notes?: string;
  photoUrl?: string;
  photoUrls?: string[];
  // Wizard-computed fields
  areaM2?: number;
  billingPeriod?: string;
  estimatedTotal?: number;
  quoteLineItems?: QuoteLineItem[];
}

// ── Pest control pricing ──────────────────────────────────────────────────────
// number = flat rate; object = bedroom-band pricing
const PEST_PRICING: Record<string, number | Record<string, number>> = {
  "General Pest Control":    { "1–2": 199, "3": 249, "4": 299 },
  "Termite Inspection":      280,
  "Rodent Control":          { "1–2": 220, "3": 270, "4": 320 },
  "Bed Bug Treatment":       { "1–2": 380, "3": 480 },
};

export function isPestService(service?: string): boolean {
  return service != null && service in PEST_PRICING;
}

export function calcPestEstimate(lead: QuoteLead): { low: number; high: number } | null {
  if (!lead.service) return null;
  const p = PEST_PRICING[lead.service];
  if (p == null) return null;
  if (typeof p === "number") return { low: p, high: p };
  if (!lead.bedrooms) return null;
  const price = p[lead.bedrooms];
  if (price == null) return null;
  return { low: price, high: price };
}

// ── Legacy estimate (unused — kept for backward compat) ───────────────────────
export const PRICING: Record<string, Record<string, { low: number; high: number; unit: "m²" | "lm" }>> = {};

export function calcEstimate(a: QuoteLead): { low: number; high: number } | null {
  if (!a.service || !a.type || !a.size) return null;
  const p = PRICING[a.service]?.[a.type];
  if (!p) return null;
  const n = parseFloat(a.size);
  if (isNaN(n) || n <= 0) return null;
  const round = (v: number) => Math.round((v * n) / 100) * 100;
  return { low: round(p.low), high: round(p.high) };
}
