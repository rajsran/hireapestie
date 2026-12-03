export interface QuoteLineItem {
  description: string;
  price: string;
}

export interface QuoteLead {
  service?: string;
  // Pest control fields
  bedrooms?: string;        // "1–2" | "3–4" | "5–6" | "7+"
  storeyType?: string;      // "single" | "double" (General Pest Control residential)
  businessType?: string;    // commercial pest control business category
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
  "Termite Inspection":      280,
  "Rodent Control":          { "1–2": 220, "3": 270, "4": 320 },
  "Bed Bug Treatment":       { "1–2": 380, "3": 480 },
};

// General Pest Control is a residential range: 1–2/3–4/5–6 bed + ≤700m² land → $220–$280.
// Double storey adds $50. 7+ bedrooms or 700m²+ land → custom quote.
const GENERAL_PEST_RANGE = { low: 220, high: 280 };
const GENERAL_PEST_DOUBLE_STOREY_SURCHARGE = 50;
const GENERAL_PEST_BEDROOM_BANDS = new Set(["1–2", "3–4", "5–6"]);

export function isPestService(service?: string): boolean {
  if (service == null) return false;
  return service === "General Pest Control" || service in PEST_PRICING;
}

export function calcPestEstimate(lead: QuoteLead): { low: number; high: number } | null {
  if (!lead.service) return null;
  if (lead.service === "General Pest Control") {
    if (!lead.bedrooms || !GENERAL_PEST_BEDROOM_BANDS.has(lead.bedrooms)) return null;
    const off = lead.storeyType === "double" ? GENERAL_PEST_DOUBLE_STOREY_SURCHARGE : 0;
    return { low: GENERAL_PEST_RANGE.low + off, high: GENERAL_PEST_RANGE.high + off };
  }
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
