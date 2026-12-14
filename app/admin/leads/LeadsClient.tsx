"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Lead } from "@/lib/leads";
import { gstBreakdown, formatAud } from "@/lib/gst";
import { ArrowLeft, Trash2, Phone, Mail, Users, ChevronDown, ChevronUp, SendHorizonal, CheckCircle2, Pencil, ChevronLeft, ChevronRight, MapPin, Ruler, DollarSign, FileText, Briefcase } from "lucide-react";

const SENDING_MESSAGES = [
  "📤 Sending the quote...",
  "🖨️ Printing pixels onto the PDF...",
  "📡 Beaming it to their inbox...",
  "🚀 Quote is cleared for launch...",
  "☕ Grab a coffee, almost there...",
  "📬 Delivering to their letterbox...",
  "🔧 Tightening the last bolt...",
  "✨ Sprinkling some professionalism...",
  "🛸 Sending via satellite...",
  "🐦 Carrier pigeon dispatched...",
];

function SendingDialog() {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setMsgIndex(i => (i + 1) % SENDING_MESSAGES.length), 1800);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl px-8 py-8 flex flex-col items-center gap-4 max-w-xs w-full mx-4">
        <div className="relative flex items-center justify-center">
          <span className="absolute w-16 h-16 rounded-full bg-orange-100 animate-ping opacity-50" />
          <div className="relative w-12 h-12 rounded-full bg-orange-500 flex items-center justify-center shadow-lg">
            <SendHorizonal className="w-5 h-5 text-white" />
          </div>
        </div>
        <div className="text-center min-h-[48px] flex items-center justify-center">
          <p
            key={msgIndex}
            className="text-sm font-semibold text-gray-700 animate-pulse"
          >
            {SENDING_MESSAGES[msgIndex]}
          </p>
        </div>
        <div className="flex gap-1">
          {[0, 1, 2].map(i => (
            <span
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-AU", {
    timeZone: "Australia/Melbourne",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function to12Hour(hhmm: string) {
  if (!hhmm) return "";
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return "";
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

function to24Hour(display: string) {
  if (!display) return "";
  const m = display.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return "";
  let h = Number(m[1]) % 12;
  if (m[3].toUpperCase() === "PM") h += 12;
  return `${String(h).padStart(2, "0")}:${m[2]}`;
}


function LeadCard({ lead, onDelete, onQuoteSent }: {
  lead: Lead;
  onDelete: (id: string) => void;
  onQuoteSent: (id: string, amount: number, updates: Partial<Lead>) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [showEdit, setShowEdit] = useState(false);

  const [amount, setAmount] = useState(lead.finalQuote ? String(lead.finalQuote) : "");
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [showConvert, setShowConvert] = useState(false);
  const [convertedAt, setConvertedAt] = useState<string | null>(null);

  const [sending,  setSending]  = useState(false);
  const [sent,     setSent]     = useState(!!lead.quoteSentAt);
  const [deleting, setDeleting] = useState(false);
  const [error,    setError]    = useState("");
  const [warning,  setWarning]  = useState("");

  async function handleDelete() {
    if (!confirm("Delete this lead? This cannot be undone.")) return;
    setDeleting(true);
    await fetch(`/api/admin/leads?id=${lead.id}`, { method: "DELETE" });
    onDelete(lead.id);
  }

  async function handleSendQuote() {
    const parsed = parseFloat(amount);
    if (!parsed || parsed <= 0) { setError("Enter a valid amount"); return; }
    setError("");
    setWarning("");
    setSending(true);

    const updates = {};

    try {
      const res = await fetch("/api/admin/leads/send-quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId: lead.id, finalAmount: parsed, updates, bookingDate: bookingDate || undefined, bookingTime: bookingTime || undefined }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Failed to send");
      } else {
        const data = await res.json().catch(() => ({}));
        setSent(true);
        setShowEdit(false);
        onQuoteSent(lead.id, parsed, updates);
        if (data.emailFailed) {
          setWarning("Email bounced — sent via SMS only");
        }
      }
    } catch {
      setError("Network error — please try again");
    } finally {
      setSending(false);
    }
  }

  const estimateText = lead.estimate
    ? `$${lead.estimate.low.toLocaleString()}–$${lead.estimate.high.toLocaleString()}`
    : null;

  const locationText = [lead.suburb, lead.postcode].filter(Boolean).join(" ");
  const finalTotalText = lead.finalQuote
    ? formatAud(gstBreakdown(lead.finalQuote).total)
    : null;
  const priceLabel = lead.accepted
    ? `Accepted · ${finalTotalText} incl. GST`
    : finalTotalText
      ? `Final · ${finalTotalText} incl. GST`
      : estimateText
        ? `Est. ${estimateText}`
        : null;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Top row */}
      <div className="px-4 pt-3 pb-2">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-ink-900 text-sm">{lead.name ?? "Unknown"}</span>
              {lead.accepted ? (
                <span className="text-[10px] bg-green-50 text-green-700 font-semibold px-2 py-0.5 rounded-full border border-green-200 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Accepted
                </span>
              ) : sent && lead.finalQuote ? (
                <span className="text-[10px] bg-blue-50 text-blue-700 font-semibold px-2 py-0.5 rounded-full border border-blue-200 flex items-center gap-1">
                  <SendHorizonal className="w-3 h-3" /> Quote sent
                </span>
              ) : null}
            </div>
            <p className="text-[11px] text-gray-400 mt-0.5">{formatDate(lead.createdAt)}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => { setShowEdit(false); setExpanded(e => !e); }}
              className="text-gray-300 hover:text-gray-500 transition-colors"
            >
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="text-gray-300 hover:text-red-500 disabled:opacity-30 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ── Always-visible summary strip ── */}
        <div className="mt-2 mb-1 flex flex-wrap gap-x-4 gap-y-1.5">
          {lead.service && (
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-orange-500">{lead.service}</span>
            </div>
          )}
          {(lead.bedrooms || lead.propertySize) && (
            <div className="flex items-center gap-1 text-gray-500">
              <Ruler className="w-3 h-3 text-gray-400" />
              <span className="text-xs font-medium">
                {lead.bedrooms ? `${lead.bedrooms} bed` : lead.propertySize}
              </span>
            </div>
          )}
          {lead.type && (
            <div className="flex items-center gap-1 text-gray-500">
              <span className="text-xs font-medium">{lead.type}</span>
            </div>
          )}
          {locationText && (
            <div className="flex items-center gap-1 text-gray-500">
              <MapPin className="w-3 h-3 text-gray-400" />
              <span className="text-xs font-medium">{locationText}</span>
            </div>
          )}
          {priceLabel && (
            <div className={`flex items-center gap-1 font-semibold text-xs ${lead.accepted ? "text-green-600" : lead.finalQuote ? "text-blue-600" : "text-gray-500"}`}>
              <DollarSign className="w-3 h-3" />
              <span>{priceLabel}</span>
            </div>
          )}
          {lead.phone && (
            <a href={`tel:${lead.phone}`} className="flex items-center gap-1 text-gray-500 hover:text-orange-500 transition-colors">
              <Phone className="w-3 h-3 text-gray-400" />
              <span className="text-xs">{lead.phone}</span>
            </a>
          )}
        </div>
      </div>

      {/* Expanded */}
      {expanded && (
        <div className="border-t border-gray-100 px-4 py-3 space-y-3">

          {/* Contact */}
          <div className="flex flex-col gap-1.5">
            {lead.email ? (
              <a href={`mailto:${lead.email}`} className="flex items-center gap-2 text-sm text-gray-600 hover:text-orange-500 transition-colors">
                <Mail className="w-3.5 h-3.5 text-gray-400" />
                {lead.email}
              </a>
            ) : (
              <p className="text-xs text-red-400 flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" /> No email — cannot send PDF
              </p>
            )}
          </div>

          {/* Job details grid */}
          {!showEdit && (
            <div className="bg-gray-50 rounded-xl px-3 py-2.5 grid grid-cols-2 gap-x-6 gap-y-2">
              {lead.service       && <Detail label="Service"    value={lead.service} />}
              {lead.propertySize      && <Detail label="Area"       value={lead.propertySize} />}
              {lead.suburb        && <Detail label="Suburb"     value={[lead.suburb, lead.postcode].filter(Boolean).join(", ")} />}
              {lead.serviceDetail && <Detail label="Treatment"  value={lead.serviceDetail} />}
              {lead.levels        && <Detail label="Levels"     value={lead.levels} />}
              {lead.roofType      && <Detail label="Roof"       value={lead.roofType} />}
              {lead.bedrooms      && <Detail label="Bedrooms"   value={lead.bedrooms} />}
              {lead.panels        && <Detail label="Panels"     value={lead.panels} />}
              {lead.type          && <Detail label="Type"       value={lead.type} />}
              {lead.size          && <Detail label="Size"       value={lead.size} />}
              {lead.timeline      && <Detail label="Timeline"   value={lead.timeline} />}
              {estimateText       && <Detail label="Est. Price" value={estimateText} />}
              {lead.finalQuote    && <Detail label="Subtotal"      value={formatAud(gstBreakdown(lead.finalQuote).subtotal)} />}
              {lead.finalQuote    && <Detail label="GST (10%)"     value={formatAud(gstBreakdown(lead.finalQuote).gst)} />}
              {lead.finalQuote    && <Detail label="Total incl GST" value={formatAud(gstBreakdown(lead.finalQuote).total)} />}
            </div>
          )}

          {/* PDF link */}
          {lead.pdfUrl && (
            <a
              href={lead.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs text-violet-600 hover:text-violet-800 font-semibold transition-colors"
            >
              <FileText className="w-3.5 h-3.5" />
              View customer PDF
            </a>
          )}

          {/* Customer photos */}
          {(() => {
            const photos = lead.photoUrls ?? (lead.photoUrl ? [lead.photoUrl] : []);
            if (photos.length === 0) return null;
            return (
              <div>
                <span className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">
                  Customer Photo{photos.length > 1 ? `s (${photos.length})` : ""}
                </span>
                <div className={`mt-1.5 grid gap-1.5 ${photos.length === 1 ? "grid-cols-1" : "grid-cols-3"}`}>
                  {photos.map((url, i) => (
                    <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="block rounded-xl overflow-hidden border border-gray-100 hover:border-orange-300 transition-colors">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt={`Customer photo ${i + 1}`} className={`w-full object-cover ${photos.length === 1 ? "max-h-48" : "aspect-square"}`} />
                    </a>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Notes */}
          {lead.notes && (
            <div>
              <span className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Notes</span>
              <p className="text-xs text-gray-700 mt-0.5 leading-relaxed">{lead.notes}</p>
            </div>
          )}

          {/* Accepted address */}
          {lead.accepted && lead.address && (
            <div className="bg-green-50 border border-green-200 rounded-xl px-3 py-2.5 space-y-0.5">
              <span className="text-[10px] text-green-600 uppercase tracking-wider font-semibold">Property Address</span>
              <p className="text-sm text-green-900 font-medium">{lead.address}</p>
              {lead.acceptedAt && (
                <p className="text-[11px] text-green-600 flex items-center gap-1 mt-0.5">
                  <CheckCircle2 className="w-3 h-3" />
                  Accepted {formatDate(lead.acceptedAt)}
                </p>
              )}
            </div>
          )}

          {/* Edit / Send panel */}
          <div className="pt-1">
            {!showEdit ? (
              <div className="flex items-center gap-4 flex-wrap">
                <button
                  onClick={() => setShowEdit(true)}
                  className="flex items-center gap-1.5 text-xs font-semibold text-orange-500 hover:text-orange-600 transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  {sent ? "Send updated quote" : "Enter final quote & send PDF"}
                </button>
                <button
                  onClick={() => setShowConvert(true)}
                  className="flex items-center gap-1.5 text-xs font-semibold text-violet-700 hover:text-violet-900 transition-colors"
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  {convertedAt ? "Convert to another job" : "Convert to Job"}
                </button>
                {convertedAt && (
                  <span className="text-[11px] text-green-600 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Job created
                  </span>
                )}
              </div>
            ) : (
              <div className="bg-gray-50 rounded-xl p-3 space-y-3 border border-gray-100">

                {/* Final amount */}
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Final Quote Amount <span className="normal-case text-gray-300">(ex-GST)</span></span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-gray-500">$</span>
                    <input
                      type="number"
                      min="1"
                      value={amount}
                      onChange={e => { setAmount(e.target.value); setError(""); }}
                      placeholder="e.g. 350"
                      className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white"
                    />
                  </div>
                  {(() => {
                    const parsed = parseFloat(amount);
                    if (!parsed || parsed <= 0) return null;
                    const { subtotal, gst, total } = gstBreakdown(parsed);
                    return (
                      <div className="mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs space-y-1">
                        <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>{formatAud(subtotal)}</span></div>
                        <div className="flex justify-between text-gray-500"><span>GST (10%)</span><span>{formatAud(gst)}</span></div>
                        <div className="flex justify-between font-bold text-gray-900 pt-1 border-t border-gray-100"><span>Total incl GST</span><span>{formatAud(total)}</span></div>
                      </div>
                    );
                  })()}
                </div>

                {/* Booking date & time */}
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Booking Date & Time <span className="normal-case text-gray-300">(optional)</span></span>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      value={bookingDate}
                      onChange={e => setBookingDate(e.target.value)}
                      className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white"
                    />
                    <input
                      type="time"
                      value={to24Hour(bookingTime)}
                      min="06:00"
                      max="20:00"
                      step={900}
                      onChange={e => setBookingTime(to12Hour(e.target.value))}
                      className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white"
                    />
                  </div>
                </div>

                {error && <p className="text-xs text-red-500">{error}</p>}

                {sending && <SendingDialog />}

                <div className="flex gap-2">
                  <button
                    onClick={handleSendQuote}
                    disabled={sending || !lead.email}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white text-xs font-bold rounded-lg py-2.5 transition-colors"
                  >
                    <SendHorizonal className="w-3.5 h-3.5" />
                    Send PDF to Customer
                  </button>
                  <button
                    onClick={() => { setShowEdit(false); setError(""); }}
                    className="px-3 text-xs text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {sent && lead.quoteSentAt && !lead.accepted && (
            <p className="text-[11px] text-blue-600 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              Last sent {formatDate(lead.quoteSentAt)}
            </p>
          )}
          {warning && (
            <p className="text-[11px] text-amber-600 flex items-center gap-1">
              ⚠ {warning}
            </p>
          )}
        </div>
      )}

      {showConvert && (
        <ConvertJobModal
          lead={lead}
          onClose={() => setShowConvert(false)}
          onCreated={() => { setShowConvert(false); setConvertedAt(new Date().toISOString()); }}
        />
      )}
    </div>
  );
}

function ConvertJobModal({ lead, onClose, onCreated }: {
  lead: Lead;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [address, setAddress] = useState(lead.address ?? [lead.suburb, lead.postcode].filter(Boolean).join(", "));
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [notes, setNotes] = useState("");
  const [notify, setNotify] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    if (!address.trim()) { setError("Enter the service address"); return; }
    if (!scheduledDate) { setError("Pick a date"); return; }
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId: lead.id,
          address: address.trim(),
          scheduledDate,
          scheduledTime: scheduledTime || undefined,
          notes: notes || undefined,
          notify,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Failed to create job");
      } else {
        onCreated();
      }
    } catch {
      setError("Network error — please try again");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-5 space-y-4" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-violet-700" />
          <h3 className="text-base font-bold text-ink-900">Convert to Job</h3>
        </div>
        <p className="text-xs text-ink-500">Create a scheduled job for <strong>{lead.name ?? "this lead"}</strong>.</p>

        <div className="flex flex-col gap-1">
          <label className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Service Address</label>
          <input
            type="text"
            value={address}
            onChange={e => setAddress(e.target.value)}
            placeholder="e.g. 12 Smith St, Alfredton VIC 3350"
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Date</label>
          <input
            type="date"
            value={scheduledDate}
            onChange={e => setScheduledDate(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Time <span className="normal-case text-gray-300">(optional)</span></label>
          <input
            type="time"
            value={to24Hour(scheduledTime)}
            min="06:00"
            max="20:00"
            step={900}
            onChange={e => setScheduledTime(to12Hour(e.target.value))}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Internal Notes <span className="normal-case text-gray-300">(optional)</span></label>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows={2}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white resize-none"
          />
        </div>

        <label className="flex items-center gap-2 text-xs text-ink-700 cursor-pointer">
          <input type="checkbox" checked={notify} onChange={e => setNotify(e.target.checked)} className="accent-violet-600" />
          Notify customer by SMS & email
        </label>

        {error && <p className="text-xs text-red-500">{error}</p>}

        <div className="flex gap-2 pt-2">
          <button
            onClick={submit}
            disabled={submitting}
            className="flex-1 flex items-center justify-center gap-1.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-40 text-white text-xs font-bold rounded-lg py-2.5 transition-colors"
          >
            <Briefcase className="w-3.5 h-3.5" />
            {submitting ? "Creating…" : "Create Job"}
          </button>
          <button
            onClick={onClose}
            disabled={submitting}
            className="px-3 text-xs text-gray-400 hover:text-gray-600 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="text-[10px] text-gray-400 uppercase tracking-wider">{label}</span>
      <p className="text-xs text-gray-700 font-medium">{value}</p>
    </div>
  );
}

export default function LeadsClient({
  leads: initial,
  total,
  page,
  totalPages,
}: {
  leads: Lead[];
  total: number;
  page: number;
  totalPages: number;
}) {
  const [leads, setLeads] = useState(initial);

  function handleDelete(id: string) {
    setLeads(l => l.filter(x => x.id !== id));
  }

  function handleQuoteSent(id: string, amount: number, updates: Partial<Lead>) {
    setLeads(l => l.map(x => x.id === id
      ? { ...x, ...updates, finalQuote: amount, quoteSentAt: new Date().toISOString() }
      : x
    ));
  }

  return (
    <div className="bg-[#FBFDF4] pt-2">
      <div className="max-w-2xl mx-auto px-4 py-6">

        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-widest font-semibold">Admin</p>
            <h1 className="text-2xl font-black text-ink-900">Leads</h1>
          </div>
          <Link
            href="/admin/dashboard"
            className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Dashboard
          </Link>
        </div>

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-gray-400" />
            <h2 className="font-bold text-ink-900">All Leads</h2>
          </div>
          <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full">
            {total} total
          </span>
        </div>

        {leads.length === 0 ? (
          <div className="text-center py-16 border-2 border-dashed border-gray-200 rounded-2xl">
            <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p className="font-semibold text-gray-500">No leads yet</p>
            <p className="text-sm text-gray-400 mt-1">New quote submissions will appear here.</p>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-3">
              {leads.map(lead => (
                <LeadCard
                  key={lead.id}
                  lead={lead}
                  onDelete={handleDelete}
                  onQuoteSent={handleQuoteSent}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6">
                {page > 1 ? (
                  <Link
                    href={`/admin/leads?page=${page - 1}`}
                    className="flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-gray-900 bg-white border border-gray-200 rounded-lg px-3 py-2 shadow-sm transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </Link>
                ) : (
                  <span />
                )}
                <span className="text-xs text-gray-400">
                  Page {page} of {totalPages}
                </span>
                {page < totalPages ? (
                  <Link
                    href={`/admin/leads?page=${page + 1}`}
                    className="flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-gray-900 bg-white border border-gray-200 rounded-lg px-3 py-2 shadow-sm transition-colors"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <span />
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
