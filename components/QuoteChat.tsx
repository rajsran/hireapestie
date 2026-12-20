"use client";

import { useState, useRef, useMemo, useEffect } from "react";
import { X, ChevronLeft, CheckCircle2, Loader2, Phone, Camera } from "lucide-react";

// ─── CONFIG ──────────────────────────────────────────────────────────────────
const CONFIG = {
  phone: "0448 163 783",

  services: [
    { id: "general-pest",       emoji: "🐛", name: "General Pest Control",      sub: "Cockroaches, ants, spiders, silverfish & more", from: "From $220", popular: true },
    { id: "termite-management", emoji: "🔍", name: "Termite Management",         sub: "Inspection & treatment to protect your home",   from: "From $280" },
    { id: "rodent-control",     emoji: "🐭", name: "Rodent Control",             sub: "Rats & mice — baiting, trapping & exclusion",   from: "From $220"               },
    { id: "pre-construction",   emoji: "🏗️",  name: "Pre-Construction Treatment", sub: "Termite barrier before your slab is poured",   from: "Custom quote"            },
    { id: "commercial",         emoji: "🏢", name: "Commercial Pest Control",    sub: "Restaurants, offices, warehouses & more",       from: "Custom quote"            },
  ],

  termiteOptions: [
    { id: "termite-inspection", emoji: "🔍", name: "Termite Inspection", sub: "Thorough inspection with detailed written report", from: "From $280"    },
    { id: "termite-treatment",  emoji: "🐜", name: "Termite Treatment",  sub: "Treat and protect your home from active termites", from: "Custom quote" },
  ],

  customerTypes: [
    { id: "residential", label: "Residential", emoji: "🏠", sub: "Houses, units & townhouses" },
    { id: "commercial",  label: "Commercial",  emoji: "🏢", sub: "Offices, shops & warehouses" },
  ],

  storeyTypes: [
    { id: "single", label: "Single Storey", emoji: "🏠" },
    { id: "double", label: "Double Storey", emoji: "🏘️" },
  ],

  bedroomOptionsNew: ["1–2", "3–4", "5–6", "7+"] as const,

  landOptions: [
    { id: "400-600", label: "400 – 600m²", maxM2: 600,  custom: false },
    { id: "600-700", label: "600 – 700m²", maxM2: 700,  custom: false },
    { id: "700plus", label: "700m²+",      maxM2: null, custom: true  },
  ],

  pestResRange: { min: 220, max: 280 },
  doubleStoreySurcharge: 50,

  // non-pest services: number = flat, object = bedroom-band pricing
  pricing: {
    "termite-inspection": 280,
    "rodent-control":     { "1–2": 220, "3": 270, "4": 320 },
    "bed-bug":            { "1–2": 380, "3": 480 },
  } as Record<string, number | Record<string, number>>,

  customServices:   ["termite-treatment", "pre-construction", "commercial", "rodent-control"],
  flatRateServices: ["termite-inspection"],

  businessTypes: [
    { id: "cafe-restaurant", label: "Cafe / Restaurant", emoji: "🍽️" },
    { id: "office",          label: "Office",            emoji: "🏢" },
    { id: "warehouse",       label: "Warehouse",         emoji: "🏭" },
    { id: "other",           label: "Other",             emoji: "✨" },
  ],

  propertyTypes: [
    { id: "house",     label: "House",           emoji: "🏠" },
    { id: "unit",      label: "Unit / Apartment", emoji: "🏢" },
    { id: "townhouse", label: "Townhouse",        emoji: "🏘️" },
  ],

  bedroomOptions: ["1–2", "3", "4", "5+"] as const,
};

// ─── Types ────────────────────────────────────────────────────────────────────
interface St {
  step: number;
  serviceId: string;
  // pest-control specific
  customerType: string;  // "residential" | "commercial"
  storeyType: string;    // "single" | "double"
  bedrooms: string;      // "1–2" | "3" | "4" | "5" | "6+"
  landSize: string;      // option id from landOptions
  // non-pest property
  propertyType: string;
  bedroomsOld: string;   // for non-pest bedroom bands
  businessType: string;  // commercial pest control business category
  name: string; email: string; phone: string; suburb: string; postcode: string; notes: string;
}

interface PhotoEntry {
  id: string; file: File; url: string | null; uploading: boolean;
}

const INIT: St = {
  step: 1,
  serviceId: "", customerType: "", storeyType: "", bedrooms: "", landSize: "",
  propertyType: "", bedroomsOld: "", businessType: "",
  name: "", email: "", phone: "", suburb: "", postcode: "", notes: "",
};

export interface QuoteChatProps {
  isOpen: boolean;
  onClose: () => void;
  initialState?: Partial<St>;
  embedded?: boolean;
  onStepChange?: (step: number) => void;
}

// ─── Pricing helpers ──────────────────────────────────────────────────────────
const BEDS_MAX: Record<string, number | null> = { "1–2": 2, "3–4": 4, "5–6": 6, "7+": null };

function isPestResRange(bedrooms: string, landSizeId: string): boolean {
  const beds = BEDS_MAX[bedrooms];
  const landOpt = CONFIG.landOptions.find(l => l.id === landSizeId);
  if (beds === undefined || beds === null) return false;
  if (!landOpt || landOpt.maxM2 === null) return false;
  return true;
}

const pestStoreyOffset = (storeyType: string) =>
  storeyType === "double" ? CONFIG.doubleStoreySurcharge : 0;
const pestRangeExcl = (storeyType: string) => {
  const off = pestStoreyOffset(storeyType);
  return `$${CONFIG.pestResRange.min + off}–$${CONFIG.pestResRange.max + off}`;
};
const pestRangeIncl = (storeyType: string) => {
  const off = pestStoreyOffset(storeyType);
  return `$${Math.round((CONFIG.pestResRange.min + off) * 1.1)}–$${Math.round((CONFIG.pestResRange.max + off) * 1.1)}`;
};

function getNonPestPrice(serviceId: string, bedrooms: string): number | null {
  const p = CONFIG.pricing[serviceId];
  if (p == null) return null;
  if (typeof p === "number") return p;
  return p[bedrooms] ?? null;
}

const fmt = (n: number) => "$" + n.toLocaleString("en-AU");
const fmtGst = (n: number) => `$${(n * 1.1).toFixed(0)} inc. GST`;

// ─── Navigation helpers ───────────────────────────────────────────────────────
const isCommercialPest = (id: string) => id === "commercial";

function nextStep(st: St): number {
  const isPest = st.serviceId === "general-pest";
  const isCustom = CONFIG.customServices.includes(st.serviceId);
  if (st.step === 1) {
    if (isPest) return 2;
    if (isCommercialPest(st.serviceId)) return 3;
    return isCustom ? 4 : 3;
  }
  if (st.step === 2) return st.customerType === "residential" ? 3 : 4;
  return st.step + 1;
}

function prevStep(st: St): number {
  const isPest = st.serviceId === "general-pest";
  const isCustom = CONFIG.customServices.includes(st.serviceId);
  if (st.step === 2) return 1;
  if (st.step === 3) return isPest ? 2 : 1;
  if (st.step === 4 && isCommercialPest(st.serviceId)) return 3;
  if (st.step === 4 && !isPest && isCustom) return 1;
  if (st.step === 4 && isPest && st.customerType === "commercial") return 2;
  return st.step - 1;
}

function getDisplayStep(st: St, startStep = 1): { display: number; total: number } {
  const isPest = st.serviceId === "general-pest";
  const isRes  = st.customerType === "residential";
  const isCustom = CONFIG.customServices.includes(st.serviceId);
  const adjust = (display: number, total: number) => {
    if (startStep <= 1) return { display, total };
    return { display: Math.max(1, display - (startStep - 1)), total: Math.max(1, total - (startStep - 1)) };
  };
  if (!isPest) {
    if (isCommercialPest(st.serviceId)) {
      const map: Record<number, number> = { 1: 1, 3: 2, 4: 3 };
      return adjust(map[st.step] ?? st.step, 3);
    }
    if (isCustom) {
      const map: Record<number, number> = { 1: 1, 4: 2 };
      return adjust(map[st.step] ?? st.step, 2);
    }
    const map: Record<number, number> = { 1: 1, 3: 2, 4: 3 };
    return adjust(map[st.step] ?? st.step, 3);
  }
  if (!isRes) {
    const map: Record<number, number> = { 1: 1, 2: 2, 4: 3 };
    return adjust(map[st.step] ?? st.step, 3);
  }
  return adjust(st.step, 4);
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function QuoteChat({ isOpen, onClose, initialState, embedded = false, onStepChange }: QuoteChatProps) {
  const initial = useMemo<St>(() => ({ ...INIT, ...(initialState ?? {}) }), [initialState]);
  const [st, setSt]             = useState<St>(initial);
  const [errs, setErrs]         = useState({ name: false, email: false, phone: false, suburb: false });
  const [stepTouched, setStepTouched] = useState(false);
  const [termiteOpen, setTermiteOpen] = useState(false);
  const [submitting, setSub]    = useState(false);
  const [photoEntries, setPhotoEntries] = useState<PhotoEntry[]>([]);
  const scrollRef               = useRef<HTMLDivElement>(null);

  const [suburbQuery, setSuburbQuery]       = useState("");
  const [suburbOptions, setSuburbOptions]   = useState<string[]>([]);
  const [suburbLoading, setSuburbLoading]   = useState(false);
  const [showSuburbDrop, setShowSuburbDrop] = useState(false);
  const suburbRef = useRef<HTMLDivElement>(null);

  const handleSuburbInput = async (val: string) => {
    const digits = val.replace(/\D/g, "").slice(0, 4);
    setSuburbQuery(digits);
    setShowSuburbDrop(false);
    setSuburbOptions([]);
    up({ suburb: "", postcode: digits });
    if (errs.suburb) setErrs(p => ({ ...p, suburb: false }));
    if (digits.length === 4) {
      setSuburbLoading(true);
      try {
        const res = await fetch(`/api/suburb?postcode=${digits}`);
        const json = await res.json() as { suburbs: string[] };
        const list = json.suburbs ?? [];
        if (list.length === 1) {
          setSuburbQuery(list[0]);
          up({ suburb: list[0], postcode: digits });
          setErrs(p => ({ ...p, suburb: false }));
        } else if (list.length > 1) {
          setSuburbOptions(list);
          setShowSuburbDrop(true);
        }
      } catch { /* silent */ }
      finally { setSuburbLoading(false); }
    }
  };

  const selectSuburb = (name: string) => {
    setSuburbQuery(name);
    up({ suburb: name });
    setShowSuburbDrop(false);
    if (errs.suburb) setErrs(p => ({ ...p, suburb: false }));
  };

  const up    = (patch: Partial<St>) => setSt(prev => ({ ...prev, ...patch }));
  const stl   = () => setTimeout(() => scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" }), 60);
  const go    = (step: number) => { up({ step }); setStepTouched(false); stl(); };
  const reset = () => {
    setSt(initial);
    setErrs({ name: false, email: false, phone: false, suburb: false });
    setStepTouched(false);
    setTermiteOpen(false);
    setSub(false);
    setPhotoEntries([]);
    setSuburbQuery(""); setSuburbOptions([]); setShowSuburbDrop(false);
  };

  const handlePhotoSelect = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).slice(0, 6 - photoEntries.length);
    if (files.length === 0) return;
    const newEntries: PhotoEntry[] = files.map(f => ({
      id: Math.random().toString(36).slice(2, 10), file: f, url: null, uploading: true,
    }));
    setPhotoEntries(prev => [...prev, ...newEntries]);
    await Promise.all(newEntries.map(async entry => {
      try {
        const fd = new FormData();
        fd.append("photo", entry.file);
        const res = await fetch("/api/quote/upload-photo", { method: "POST", body: fd });
        const url = res.ok ? ((await res.json()).url as string) : null;
        setPhotoEntries(prev => prev.map(p => p.id === entry.id ? { ...p, url, uploading: false } : p));
      } catch {
        setPhotoEntries(prev => prev.map(p => p.id === entry.id ? { ...p, uploading: false } : p));
      }
    }));
  };

  const removePhoto = (id: string) => setPhotoEntries(prev => prev.filter(p => p.id !== id));

  useEffect(() => { onStepChange?.(st.step); }, [st.step, onStepChange]);

  if (!embedded && !isOpen) return null;

  const svc             = CONFIG.services.find(s => s.id === st.serviceId);
  const isPestControl   = st.serviceId === "general-pest";
  const isResidential   = st.customerType === "residential";
  const isCommercial    = st.customerType === "commercial";
  const isAlwaysCustom  = CONFIG.customServices.includes(st.serviceId);
  const isFlatRateSvc   = CONFIG.flatRateServices.includes(st.serviceId);

  // Pricing — pest residential is a flat range ($220–$280 + GST) for all non-custom combos
  const pestResInRange = isPestControl && isResidential && isPestResRange(st.bedrooms, st.landSize);
  const isPestResCustom = isPestControl && isResidential
    && (st.bedrooms === "7+" || (!!st.landSize && !pestResInRange && !!st.bedrooms));
  const nonPestPrice = !isPestControl
    ? getNonPestPrice(st.serviceId, st.bedroomsOld)
    : null;
  const isNonPestCustom = !isPestControl && !isAlwaysCustom && !isFlatRateSvc
    && !!st.bedroomsOld && nonPestPrice === null;

  // Can continue checks per step
  const step2CanContinue = !!st.customerType;
  const step3PestCanContinue = !!st.storeyType && !!st.bedrooms && !!st.landSize;
  const step3NonPestCanContinue = isCommercialPest(st.serviceId)
    ? !!st.businessType
    : isAlwaysCustom
      ? true
      : isFlatRateSvc
        ? !!st.propertyType
        : !!st.propertyType && !!st.bedroomsOld;

  const validateAndSubmit = () => {
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(st.email.trim());
    const e = { name: !st.name.trim(), email: !emailOk, phone: !st.phone.trim(), suburb: !st.suburb.trim() };
    setErrs(e);
    if (!e.name && !e.email && !e.phone && !e.suburb) handleSubmit();
  };

  const handleSubmit = async () => {
    setSub(true);
    const uploadedUrls = photoEntries.filter(p => p.url).map(p => p.url!);

    let desc = svc?.name ?? "";
    let finalPrice: number | null = null;

    if (isPestControl && isResidential) {
      const landLabel = CONFIG.landOptions.find(l => l.id === st.landSize)?.label ?? "";
      desc = `${svc?.name} · Residential ${st.storeyType} storey · ${st.bedrooms} bed · ${landLabel}`;
      finalPrice = null;
    } else if (isPestControl && isCommercial) {
      desc = `${svc?.name} · Commercial`;
    } else {
      if (isCommercialPest(st.serviceId) && st.businessType) desc += ` · ${st.businessType}`;
      if (st.bedroomsOld) desc += ` · ${st.bedroomsOld} Bed`;
      if (st.propertyType) desc += ` · ${st.propertyType}`;
      finalPrice = isFlatRateSvc ? getNonPestPrice(st.serviceId, "") : (isNonPestCustom ? null : nonPestPrice);
    }

    const body = {
      service:        svc?.name,
      customerType:   st.customerType   || undefined,
      storeyType:     st.storeyType     || undefined,
      bedrooms:       isPestControl ? st.bedrooms : st.bedroomsOld || undefined,
      landSize:       st.landSize       || undefined,
      type:           st.propertyType || (isCommercialPest(st.serviceId) ? st.businessType : "") || undefined,
      businessType:   st.businessType   || undefined,
      estimatedTotal: finalPrice        ?? undefined,
      quoteLineItems: [{
        description: desc,
        price: isPestControl && isResidential && !isPestResCustom && pestResInRange
          ? `${pestRangeExcl(st.storeyType)} + GST (${pestRangeIncl(st.storeyType)} inc. GST)`
          : finalPrice != null ? fmtGst(finalPrice) : "Custom quote",
      }],
      name: st.name, email: st.email, phone: st.phone,
      suburb: st.suburb, postcode: st.postcode || undefined,
      notes: st.notes || undefined,
      photoUrls: uploadedUrls.length > 0 ? uploadedUrls : undefined,
    };

    try {
      await fetch("/api/quote/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    } catch { /* non-critical */ }
    setSub(false);
    go(6);
  };

  const { display: displayStep, total: totalSteps } = getDisplayStep(st, initial.step);
  const showHeader = st.step >= 1 && st.step <= 4;
  const showFooter = st.step >= 2 && st.step <= 4;

  const stepCanContinue = (() => {
    if (st.step === 2) return step2CanContinue;
    if (st.step === 3 && isPestControl) return step3PestCanContinue;
    if (st.step === 3 && !isPestControl) return step3NonPestCanContinue;
    return true;
  })();

  return (
    <>
      {!embedded && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      )}

      <div
        className={
          embedded
            ? "w-full max-w-[460px] mx-auto"
            : "fixed inset-0 z-50 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-[420px]"
        }
      >
        <div
          className={
            embedded
              ? "relative bg-white rounded-3xl min-h-[420px] max-h-[640px] sm:max-h-[700px] shadow-xl border border-gray-100 flex flex-col overflow-hidden"
              : "relative bg-white h-full md:rounded-3xl md:h-[700px] shadow-2xl flex flex-col overflow-hidden"
          }
        >

          {/* ── Header ── */}
          {showHeader && (
            <div className="bg-ink-900 px-4 pt-2 pb-2 shrink-0">
              <div className="flex items-center justify-between mb-1.5">
                <button
                  onClick={() => go(prevStep(st))}
                  aria-label="Go back"
                  className={`w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors ${st.step === 1 || (embedded && st.step === initial.step) ? "invisible pointer-events-none" : ""}`}
                >
                  <ChevronLeft className="w-4 h-4 text-white" />
                </button>
                <span className="text-white/60 text-[11px] font-semibold tracking-wide">Step {displayStep} of {totalSteps}</span>
                {embedded ? (
                  <span className="w-7 h-7" aria-hidden="true" />
                ) : (
                  <button onClick={onClose} aria-label="Close" className="text-white/50 hover:text-white p-1 transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
              <div className="w-full bg-white/10 rounded-full h-1">
                <div
                  className="bg-lime-400 h-1 rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${(displayStep / totalSteps) * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* ── Scrollable body ── */}
          <div
            ref={scrollRef}
            className={`flex-1 overflow-y-auto ${showHeader ? "bg-gray-50" : "bg-white"}`}
          >

            {/* ══ STEP 1: Service ══ */}
            {st.step === 1 && (
              <div className="px-4 pt-5 pb-6">
                <h3 className="font-display font-black text-[1.2rem] text-ink-900 mb-1">What service do you need?</h3>
                <p className="text-ink-400 text-xs mb-4">Tap an option to get started ⚡</p>
                <div className="flex flex-col gap-2">
                  {CONFIG.services.map((s, i) => {
                    const isTermiteParent = s.id === "termite-management";
                    const pickService = (id: string) => {
                      up({ serviceId: id, customerType: "", storeyType: "", bedrooms: "", landSize: "", propertyType: "", bedroomsOld: "", businessType: "" });
                      go(nextStep({ ...st, serviceId: id, step: 1 }));
                    };
                    return (
                      <div key={s.id} className="flex flex-col gap-2">
                        <button
                          onClick={() => {
                            if (isTermiteParent) setTermiteOpen(o => !o);
                            else pickService(s.id);
                          }}
                          className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-left active:scale-[0.98] transition-all group ${
                            i === 0
                              ? "bg-lime-50 border-2 border-lime-400 ring-2 ring-lime-400/20 hover:border-lime-500"
                              : "bg-white border border-gray-200 shadow-sm hover:border-lime-400 hover:bg-lime-50"
                          }`}
                        >
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-lg transition-colors ${
                            i === 0
                              ? "bg-lime-600 border border-lime-700 group-hover:bg-lime-700"
                              : "bg-lime-50 border border-lime-100 group-hover:bg-lime-100"
                          }`}>
                            <span>{s.emoji}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="font-semibold text-ink-900 text-sm leading-tight">{s.name}</p>
                              {s.popular && (
                                <span className="shrink-0 text-[10px] font-bold bg-accent-500 text-white px-1.5 py-0.5 rounded-full leading-none">
                                  Popular
                                </span>
                              )}
                            </div>
                            <p className="text-ink-400 text-[11px] mt-0.5 leading-tight">{s.sub}</p>
                          </div>
                          <span className="font-bold text-xs whitespace-nowrap text-lime-700 shrink-0">
                            {isTermiteParent ? (termiteOpen ? "Close" : s.from) : s.from}
                          </span>
                        </button>

                        {isTermiteParent && termiteOpen && (
                          <div className="flex flex-col gap-2 pl-4 border-l-2 border-lime-200 ml-5">
                            {CONFIG.termiteOptions.map(opt => (
                              <button
                                key={opt.id}
                                onClick={() => pickService(opt.id)}
                                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-left bg-white border border-gray-200 shadow-sm hover:border-lime-400 hover:bg-lime-50 active:scale-[0.98] transition-all group"
                              >
                                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-base bg-lime-50 border border-lime-100 group-hover:bg-lime-100 transition-colors">
                                  <span>{opt.emoji}</span>
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="font-semibold text-ink-900 text-sm leading-tight">{opt.name}</p>
                                  <p className="text-ink-400 text-[11px] mt-0.5 leading-tight">{opt.sub}</p>
                                </div>
                                <span className="font-bold text-xs whitespace-nowrap text-lime-700 shrink-0">{opt.from}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ══ STEP 2: Customer type (pest control only) ══ */}
            {st.step === 2 && isPestControl && (
              <div className="px-4 pt-5 pb-4 space-y-5">
                <div>
                  <h3 className="font-display font-black text-[1.2rem] text-ink-900 mb-1">Who is this for?</h3>
                  <p className="text-ink-400 text-xs">General Pest Control</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {CONFIG.customerTypes.map(ct => (
                    <button
                      key={ct.id}
                      onClick={() => {
                        up({ customerType: ct.id });
                        go(nextStep({ ...st, customerType: ct.id, step: 2 }));
                      }}
                      className={`flex flex-col items-center gap-1.5 py-4 rounded-2xl border-2 text-center transition-all active:scale-[0.98] ${
                        st.customerType === ct.id
                          ? "bg-lime-50 border-lime-500"
                          : "bg-white border-gray-200 hover:border-lime-300"
                      }`}
                    >
                      <span className="text-2xl">{ct.emoji}</span>
                      <span className="font-bold text-sm text-ink-900">{ct.label}</span>
                      <span className="text-[11px] text-ink-400 px-2 leading-tight">{ct.sub}</span>
                    </button>
                  ))}
                </div>
                {isCommercial && (
                  <div className="bg-lime-50 border-2 border-lime-200 rounded-2xl p-5 text-center">
                    <div className="text-3xl mb-2">🏢</div>
                    <p className="font-bold text-ink-900 text-sm mb-1">Free On-Site Quote</p>
                    <p className="text-ink-400 text-sm leading-relaxed">
                      Every commercial job is unique. We&apos;ll visit and provide a detailed fixed-price quote — free, no obligation.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* ══ STEP 3a: Pest Control Residential property details ══ */}
            {st.step === 3 && isPestControl && isResidential && (
              <div className="px-4 pt-3 pb-4 space-y-3">
                <div>
                  <h3 className="font-display font-black text-[1.2rem] text-ink-900 leading-tight">Your property</h3>
                  <p className="text-ink-400 text-xs">Residential · General Pest Control</p>
                </div>

                {/* Storey type */}
                <div>
                  <p className="text-xs font-semibold text-ink-500 mb-1.5">
                    Property type
                    {stepTouched && !st.storeyType && <span className="text-red-500 ml-1">· Required</span>}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {CONFIG.storeyTypes.map(st2 => (
                      <button
                        key={st2.id}
                        onClick={() => up({ storeyType: st2.id })}
                        className={`flex flex-col items-center gap-1 py-3 rounded-2xl border-2 text-center transition-all active:scale-[0.98] ${
                          st.storeyType === st2.id
                            ? "bg-lime-50 border-lime-500"
                            : "bg-white border-gray-200 hover:border-lime-300"
                        }`}
                      >
                        <span className="text-2xl">{st2.emoji}</span>
                        <span className="font-semibold text-sm text-ink-900">{st2.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bedrooms */}
                <div>
                  <p className="text-xs font-semibold text-ink-500 mb-1.5">
                    Bedrooms
                    {stepTouched && !st.bedrooms && <span className="text-red-500 ml-1">· Required</span>}
                  </p>
                  <div className="grid grid-cols-4 gap-1.5">
                    {CONFIG.bedroomOptionsNew.map(b => {
                      const sel = st.bedrooms === b;
                      const isCustomBed = b === "7+";
                      return (
                        <button
                          key={b}
                          onClick={() => up({ bedrooms: b })}
                          className={`flex flex-col items-center gap-0.5 py-3 rounded-xl border-2 text-sm font-bold transition-all active:scale-[0.98] ${
                            sel
                              ? "bg-lime-600 border-lime-600 text-white"
                              : "bg-white border-gray-200 text-ink-900 hover:border-lime-400"
                          }`}
                        >
                          <span>{b}</span>
                          <span className={`text-[9px] font-normal ${sel ? "text-lime-100" : "text-ink-300"}`}>
                            {isCustomBed ? "Custom" : "Base"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Land size */}
                <div>
                  <p className="text-xs font-semibold text-ink-500 mb-1.5">
                    Land size
                    {stepTouched && !st.landSize && <span className="text-red-500 ml-1">· Required</span>}
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {CONFIG.landOptions.map(lo => {
                      const sel = st.landSize === lo.id;
                      return (
                        <button
                          key={lo.id}
                          onClick={() => up({ landSize: lo.id })}
                          className={`flex flex-col items-center justify-center gap-0.5 px-2 py-3 rounded-xl border-2 text-sm transition-all active:scale-[0.98] ${
                            sel
                              ? "bg-lime-600 border-lime-600 text-white"
                              : "bg-white border-gray-200 text-ink-900 hover:border-lime-400"
                          }`}
                        >
                          <span className="font-semibold text-[13px] leading-tight text-center">{lo.label}</span>
                          <span className={`text-[10px] font-medium ${sel ? "text-lime-100" : "text-ink-300"}`}>
                            {lo.custom ? "Custom" : "Included"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ══ STEP 3b: Non-pest property details ══ */}
            {st.step === 3 && !isPestControl && svc && (
              <div className="px-4 pt-5 pb-4 space-y-5">
                <div>
                  <h3 className="font-display font-black text-[1.2rem] text-ink-900 mb-1">Your property</h3>
                  <p className="text-ink-400 text-xs">{svc.name}</p>
                </div>

                {isAlwaysCustom && isCommercialPest(st.serviceId) ? (
                  <div>
                    <p className="text-xs font-semibold text-ink-500 mb-2">
                      Business type
                      {stepTouched && !st.businessType && <span className="text-red-500 ml-1">· Required</span>}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {CONFIG.businessTypes.map(bt => (
                        <button
                          key={bt.id}
                          onClick={() => up({ businessType: bt.label })}
                          className={`flex flex-col items-center gap-1.5 py-4 rounded-2xl border-2 text-center transition-all active:scale-[0.98] ${
                            st.businessType === bt.label
                              ? "bg-lime-50 border-lime-500"
                              : "bg-white border-gray-200 hover:border-lime-300"
                          }`}
                        >
                          <span className="text-2xl">{bt.emoji}</span>
                          <span className="text-xs font-semibold text-ink-900 leading-tight px-1">{bt.label}</span>
                        </button>
                      ))}
                    </div>
                    <div className="mt-4 bg-lime-50 border border-lime-200 rounded-2xl p-4 text-center">
                      <p className="font-bold text-ink-900 text-xs mb-1">Free On-Site Quote</p>
                      <p className="text-ink-400 text-[11px] leading-relaxed">
                        Every commercial job is different — we&apos;ll visit and provide a detailed fixed-price quote, no obligation.
                      </p>
                    </div>
                  </div>
                ) : isAlwaysCustom ? (
                  <div className="bg-lime-50 border-2 border-lime-200 rounded-2xl p-6 text-center">
                    <div className="text-4xl mb-3">{svc.emoji}</div>
                    <p className="font-bold text-ink-900 text-sm mb-2">Free On-Site Quote</p>
                    <p className="text-ink-400 text-sm leading-relaxed">
                      Every {svc.name.toLowerCase()} job is unique. We&apos;ll visit your property
                      and provide a detailed fixed-price quote — completely free, no obligation.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Property type */}
                    <div>
                      <p className="text-xs font-semibold text-ink-500 mb-2">
                        Property type
                        {stepTouched && !st.propertyType && <span className="text-red-500 ml-1">· Required</span>}
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {CONFIG.propertyTypes.map(pt => (
                          <button
                            key={pt.id}
                            onClick={() => up({ propertyType: pt.label })}
                            className={`flex flex-col items-center gap-1.5 py-3.5 rounded-2xl border-2 text-center transition-all active:scale-[0.98] ${
                              st.propertyType === pt.label
                                ? "bg-lime-50 border-lime-500"
                                : "bg-white border-gray-200 hover:border-lime-300"
                            }`}
                          >
                            <span className="text-2xl">{pt.emoji}</span>
                            <span className="text-xs font-semibold text-ink-900 leading-tight px-1">{pt.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {!isFlatRateSvc && (
                      <div>
                        <p className="text-xs font-semibold text-ink-500 mb-2">
                          Bedrooms
                          {stepTouched && !st.bedroomsOld && <span className="text-red-500 ml-1">· Required</span>}
                        </p>
                        <div className="grid grid-cols-4 gap-2">
                          {CONFIG.bedroomOptions.map(b => {
                            const bedPrice = getNonPestPrice(st.serviceId, b);
                            const sel = st.bedroomsOld === b;
                            return (
                              <button
                                key={b}
                                onClick={() => up({ bedroomsOld: b })}
                                className={`flex flex-col items-center gap-0.5 py-3 rounded-xl border-2 text-sm font-bold transition-all active:scale-[0.98] ${
                                  sel
                                    ? "bg-lime-600 border-lime-600 text-white"
                                    : "bg-white border-gray-200 text-ink-900 hover:border-lime-400"
                                }`}
                              >
                                <span>{b}</span>
                                <span className={`text-[10px] font-normal ${sel ? "text-lime-100" : "text-ink-300"}`}>
                                  {b === "5+" ? "Custom" : bedPrice ? fmt(bedPrice) : "Custom"}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {isFlatRateSvc && (
                      <div className="bg-lime-50 border border-lime-200 rounded-2xl px-4 py-3 flex items-center justify-between">
                        <div>
                          <p className="text-xs text-ink-400">Starting price</p>
                          <p className="font-bold text-ink-900 text-sm mt-0.5">Includes detailed written report</p>
                        </div>
                        <span className="font-display font-black text-lime-700 text-2xl">From $280</span>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* ══ STEP 4: Contact details ══ */}
            {st.step === 4 && (
              <div className="px-4 pt-5 pb-4">
                <h3 className="font-display font-black text-[1.2rem] text-ink-900 mb-1">Your details</h3>
                <p className="text-ink-400 text-xs mb-4">So we can send your quote and call to confirm.</p>
                <div className="flex flex-col gap-3">
                  <div>
                    <input
                      type="text"
                      value={st.name}
                      onChange={e => { up({ name: e.target.value }); if (errs.name) setErrs(p => ({ ...p, name: false })); }}
                      placeholder="Name *"
                      autoComplete="name"
                      className={`w-full bg-white border rounded-2xl px-4 py-3.5 text-sm text-ink-900 placeholder-ink-300 focus:outline-none focus:ring-2 focus:ring-lime-100 transition-all ${errs.name ? "border-red-400" : "border-gray-200 focus:border-lime-400"}`}
                    />
                    {errs.name && <p className="text-red-500 text-xs mt-1 ml-1">Enter your name</p>}
                  </div>
                  <div>
                    <input
                      type="email"
                      value={st.email}
                      onChange={e => { up({ email: e.target.value }); if (errs.email) setErrs(p => ({ ...p, email: false })); }}
                      placeholder="Email * (we'll send your quote here)"
                      autoComplete="email"
                      className={`w-full bg-white border rounded-2xl px-4 py-3.5 text-sm text-ink-900 placeholder-ink-300 focus:outline-none focus:ring-2 focus:ring-lime-100 transition-all ${errs.email ? "border-red-400" : "border-gray-200 focus:border-lime-400"}`}
                    />
                    {errs.email && <p className="text-red-500 text-xs mt-1 ml-1">Enter a valid email address</p>}
                  </div>
                  <div>
                    <input
                      type="tel"
                      value={st.phone}
                      onChange={e => { up({ phone: e.target.value }); if (errs.phone) setErrs(p => ({ ...p, phone: false })); }}
                      placeholder="Phone * (04XX XXX XXX)"
                      autoComplete="tel"
                      className={`w-full bg-white border rounded-2xl px-4 py-3.5 text-sm text-ink-900 placeholder-ink-300 focus:outline-none focus:ring-2 focus:ring-lime-100 transition-all ${errs.phone ? "border-red-400" : "border-gray-200 focus:border-lime-400"}`}
                    />
                    {errs.phone && <p className="text-red-500 text-xs mt-1 ml-1">Enter a phone number</p>}
                  </div>
                  <div className="relative" ref={suburbRef}>
                    <div className="relative">
                      {st.suburb ? (
                        <div className={`w-full flex items-center justify-between bg-white border-2 border-lime-400 rounded-2xl px-4 py-3.5 ${errs.suburb ? "border-red-400" : ""}`}>
                          <div className="flex items-center gap-2 min-w-0">
                            <CheckCircle2 className="w-4 h-4 text-lime-500 shrink-0" />
                            <span className="text-sm font-semibold text-ink-900 truncate">{st.suburb}</span>
                            {st.postcode && <span className="text-xs text-ink-300 shrink-0">{st.postcode}</span>}
                          </div>
                          <button
                            type="button"
                            onClick={() => { setSuburbQuery(""); up({ suburb: "", postcode: "" }); setSuburbOptions([]); }}
                            className="text-ink-300 hover:text-ink-600 text-xs font-medium transition-colors shrink-0 ml-2"
                          >
                            Change
                          </button>
                        </div>
                      ) : (
                        <input
                          type="text"
                          inputMode="numeric"
                          pattern="\d*"
                          maxLength={4}
                          value={suburbQuery}
                          onChange={e => handleSuburbInput(e.target.value)}
                          onBlur={() => setTimeout(() => setShowSuburbDrop(false), 150)}
                          placeholder="Postcode * (e.g. 3029)"
                          autoComplete="postal-code"
                          className={`w-full bg-white border rounded-2xl px-4 py-3.5 pr-10 text-sm text-ink-900 placeholder-ink-300 focus:outline-none focus:ring-2 focus:ring-lime-100 transition-all ${errs.suburb ? "border-red-400" : "border-gray-200 focus:border-lime-400"}`}
                        />
                      )}
                      {suburbLoading && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                          <Loader2 className="w-4 h-4 text-lime-400 animate-spin" />
                        </div>
                      )}
                    </div>
                    {showSuburbDrop && suburbOptions.length > 1 && (
                      <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-2xl shadow-card-lg overflow-hidden">
                        <p className="px-4 pt-2.5 pb-1 text-[10px] font-semibold text-ink-300 uppercase tracking-wide">
                          Select your suburb — {st.postcode}
                        </p>
                        {suburbOptions.map(s => (
                          <button
                            key={s}
                            type="button"
                            onMouseDown={() => selectSuburb(s)}
                            className="w-full text-left px-4 py-3 text-sm text-ink-900 hover:bg-lime-50 hover:text-lime-700 transition-colors border-t border-gray-100 first:border-0 flex items-center justify-between"
                          >
                            <span>{s}</span>
                            <span className="text-ink-300 text-xs">{st.postcode}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {errs.suburb && <p className="text-red-500 text-xs mt-1 ml-1">Enter your postcode to find your suburb</p>}
                  </div>

                  {/* Photo upload */}
                  <div>
                    {photoEntries.length > 0 && (
                      <div className="grid grid-cols-3 gap-2 mb-2">
                        {photoEntries.map(entry => (
                          <div key={entry.id} className="relative aspect-square rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
                            {entry.uploading ? (
                              <div className="w-full h-full flex items-center justify-center">
                                <Loader2 className="w-5 h-5 text-lime-400 animate-spin" />
                              </div>
                            ) : (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={URL.createObjectURL(entry.file)} alt="" className="w-full h-full object-cover" />
                            )}
                            <button
                              type="button"
                              onClick={() => removePhoto(entry.id)}
                              className="absolute top-1 right-1 w-5 h-5 bg-black/50 hover:bg-red-500 rounded-full flex items-center justify-center transition-colors"
                            >
                              <X className="w-3 h-3 text-white" />
                            </button>
                            {entry.url && (
                              <div className="absolute bottom-1 left-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                                <span className="text-white text-[8px] font-bold leading-none">✓</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    {photoEntries.length < 6 && (
                      <label className="flex items-center gap-3 px-4 py-3.5 bg-white border border-dashed border-gray-200 hover:border-lime-300 rounded-2xl cursor-pointer transition-colors group">
                        <div className="w-8 h-8 rounded-xl bg-lime-50 flex items-center justify-center shrink-0">
                          <Camera className="w-4 h-4 text-lime-500" />
                        </div>
                        <span className="text-sm text-ink-400 group-hover:text-ink-600 transition-colors">
                          {photoEntries.length === 0 ? "Upload photos (optional)" : `Add another (${photoEntries.length}/6)`}
                        </span>
                        <input
                          type="file" accept="image/*" multiple className="hidden"
                          onChange={e => { if (e.target.files) handlePhotoSelect(e.target.files); e.target.value = ""; }}
                        />
                      </label>
                    )}
                  </div>

                  <textarea
                    value={st.notes}
                    onChange={e => up({ notes: e.target.value })}
                    placeholder="Notes (optional) — gate code, dog on property, areas of concern…"
                    rows={3}
                    className="w-full bg-white border border-gray-200 rounded-2xl px-4 py-3.5 text-sm text-ink-900 placeholder-ink-300 focus:outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-100 transition-all resize-none"
                  />
                </div>
              </div>
            )}

            {/* ══ STEP 6: Success ══ */}
            {st.step === 6 && (() => {
              const isQuoteCustom = (isPestControl && isCommercial) || isAlwaysCustom || isPestResCustom || isNonPestCustom;
              const priceBig = isFlatRateSvc
                ? "From $280"
                : isPestControl && isResidential && pestResInRange
                  ? `${pestRangeExcl(st.storeyType)}`
                  : !isPestControl && nonPestPrice != null
                    ? fmt(nonPestPrice)
                    : null;
              const priceSub = isFlatRateSvc
                ? "Starting price · includes written report"
                : isPestControl && isResidential && pestResInRange
                  ? `+ GST (${pestRangeIncl(st.storeyType)} inc. GST)`
                  : !isPestControl && nonPestPrice != null
                    ? "Estimated price"
                    : "";
              return (
              <div className="flex flex-col h-full">
                {!embedded && (
                  <button onClick={onClose} aria-label="Close" className="absolute top-4 right-4 z-10 text-ink-300 hover:text-ink-600 p-1 transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                )}
                <div className="flex-1 flex flex-col items-center justify-center px-6 py-10 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-lime-50 border border-lime-100 flex items-center justify-center mb-4">
                    <CheckCircle2 className="w-8 h-8 text-lime-600" />
                  </div>
                  <h3 className="font-display font-black text-xl text-ink-900 mb-2">
                    Thanks{st.name ? `, ${st.name.split(" ")[0]}` : ""}!
                  </h3>
                  <p className="text-ink-400 text-sm leading-relaxed max-w-xs">
                    We&apos;ve received your request and sent your quote PDF to{" "}
                    <strong className="text-ink-700">{st.email}</strong>. We&apos;ll call you shortly to confirm.
                  </p>

                  {/* Price card */}
                  <div className="mt-5 w-full max-w-xs bg-ink-900 rounded-2xl px-5 py-4 text-center">
                    <p className="text-white/50 text-[10px] uppercase tracking-widest">
                      {isQuoteCustom ? "Your quote" : isFlatRateSvc ? "Starting price" : "Estimated price"}
                    </p>
                    {isQuoteCustom ? (
                      <>
                        <p className="font-display font-black text-white text-2xl mt-1">Custom quote</p>
                        <p className="text-white/40 text-[11px] mt-1">Free on-site inspection — no obligation</p>
                      </>
                    ) : (
                      <>
                        <p className="font-display font-black text-white text-3xl mt-1">{priceBig ?? "—"}</p>
                        {priceSub && <p className="text-white/40 text-[11px] mt-1">{priceSub}</p>}
                      </>
                    )}
                  </div>

                  {st.phone && (
                    <div className="mt-3 bg-lime-50 border border-lime-100 rounded-2xl px-6 py-3 text-center">
                      <p className="text-lime-500 text-xs">We&apos;ll call you on</p>
                      <p className="font-display font-black text-lime-700 text-xl mt-0.5">{st.phone}</p>
                      <p className="text-lime-400 text-[11px] mt-1">within 24 hours · usually much sooner</p>
                    </div>
                  )}
                </div>
                <div className="px-5 pb-8 pt-3 border-t border-gray-100 flex flex-col gap-2 shrink-0">
                  <a
                    href={`tel:${CONFIG.phone.replace(/\s/g, "")}`}
                    className="w-full py-4 flex items-center justify-center gap-2 bg-accent-500 text-white font-bold rounded-2xl text-sm hover:bg-accent-600 active:scale-[0.98] transition-all"
                  >
                    <Phone className="w-4 h-4" /> Call Now: {CONFIG.phone}
                  </a>
                  <button
                    onClick={() => { reset(); go(initial.step); }}
                    className="w-full py-3 text-ink-400 text-sm font-medium hover:text-ink-600 transition-colors"
                  >
                    Start a new quote
                  </button>
                </div>
              </div>
              );
            })()}

          </div>

          {/* ── Pinned footer CTA (steps 2–4) ── */}
          {showFooter && (
            <div className="shrink-0 bg-white border-t border-gray-100">
              <div className="px-5 pb-6 pt-3">
                <button
                  onClick={
                    st.step === 4 ? validateAndSubmit :
                    () => {
                      if (stepCanContinue) go(nextStep(st));
                      else setStepTouched(true);
                    }
                  }
                  disabled={submitting}
                  className="w-full py-4 bg-gradient-to-b from-accent-400 to-accent-600 text-white font-bold rounded-2xl text-sm hover:from-orange-500 hover:to-orange-700 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-[0_4px_20px_rgba(245,138,31,0.35)]"
                >
                  {submitting
                    ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending…</>
                    : st.step === 4 ? "Send Quote Request" : "Continue"}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </>
  );
}
