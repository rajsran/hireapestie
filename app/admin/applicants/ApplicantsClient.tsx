"use client";

import { useMemo, useState } from "react";
import { Mail, Phone, MapPin, FileText, Trash2, UserPlus, ChevronDown, ExternalLink, Link2, Check } from "lucide-react";

export interface Applicant {
  id: string; fullName: string; email: string; phone: string;
  suburb: string; postcode: string; role: string; experience: string;
  pestLicence: string; licenceNumber: string; driversLicence: boolean;
  workRights: string; availability: string; startDate: string;
  message: string; resumeUrl: string; status: string; createdAt: string;
}

const STATUSES = [
  { key: "new",       label: "New",          tone: "bg-accent-500/15 text-accent-600" },
  { key: "contacted", label: "Contacted",    tone: "bg-blue-100 text-blue-700" },
  { key: "interview", label: "Interview",    tone: "bg-purple-100 text-purple-700" },
  { key: "hired",     label: "Hired",        tone: "bg-violet-100 text-violet-700" },
  { key: "rejected",  label: "Not proceeding", tone: "bg-gray-200 text-gray-600" },
];
const tone = (s: string) => STATUSES.find(x => x.key === s)?.tone ?? STATUSES[0].tone;

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString("en-AU", { timeZone: "Australia/Melbourne", day: "2-digit", month: "short", year: "numeric" });

function Detail({ k, v }: { k: string; v?: string }) {
  if (!v) return null;
  return (
    <div>
      <p className="text-[11px] uppercase tracking-wider text-ink-300 font-semibold">{k}</p>
      <p className="text-sm text-ink-900">{v}</p>
    </div>
  );
}

export default function ApplicantsClient({ applicants: initial, error }: { applicants: Applicant[]; error?: string }) {
  const [list, setList] = useState(initial);
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [copied, setCopied] = useState(false);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: list.length };
    STATUSES.forEach(s => (c[s.key] = list.filter(a => a.status === s.key).length));
    return c;
  }, [list]);
  const shown = filter === "all" ? list : list.filter(a => a.status === filter);

  async function setStatus(id: string, status: string) {
    const prev = list;
    setList(l => l.map(a => (a.id === id ? { ...a, status } : a)));
    const res = await fetch("/api/admin/applicants", {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }),
    });
    if (!res.ok) { setList(prev); setMsg("Could not update status. Please try again."); }
  }

  async function remove(a: Applicant) {
    if (!confirm(`Delete ${a.fullName}'s application? This cannot be undone.`)) return;
    const res = await fetch(`/api/admin/applicants?id=${encodeURIComponent(a.id)}`, { method: "DELETE" });
    if (res.ok) setList(l => l.filter(x => x.id !== a.id));
    else setMsg("Could not delete. Please try again.");
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/join`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard unavailable */ }
  }

  return (
    <div className="bg-[#FBFDF4] pt-2">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-violet-700">Admin</p>
            <h1 className="font-display font-bold text-3xl text-ink-900">Applicants</h1>
            <p className="text-sm text-ink-500 mt-1">People who applied to become a Pestie.</p>
          </div>
          <div className="flex gap-2">
            <button onClick={copyLink} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border-2 border-ink-900 text-sm font-semibold hover:bg-violet-50">
              {copied ? <><Check className="w-4 h-4 text-violet-700" /> Copied</> : <><Link2 className="w-4 h-4" /> Copy /join link</>}
            </button>
            <a href="/join" target="_blank" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-accent-500 text-white text-sm font-bold">
              <ExternalLink className="w-4 h-4" /> Open form
            </a>
          </div>
        </div>

        {(error || msg) && (
          <p role="alert" className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-4 text-sm text-red-600">{error || msg}</p>
        )}

        <div className="flex gap-1.5 overflow-x-auto pb-2 mb-4">
          {[{ key: "all", label: "All" }, ...STATUSES].map(s => (
            <button
              key={s.key}
              onClick={() => setFilter(s.key)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-sm font-semibold border-2 ${
                filter === s.key ? "bg-ink-900 text-white border-ink-900" : "bg-white text-ink-700 border-violet-100 hover:border-ink-900"
              }`}
            >
              {s.label} <span className="opacity-70">{counts[s.key] ?? 0}</span>
            </button>
          ))}
        </div>

        {shown.length === 0 ? (
          <div className="text-center py-16 border-2 border-dashed border-violet-400 rounded-2xl bg-white">
            <UserPlus className="w-12 h-12 mx-auto mb-3 text-violet-400" />
            <p className="font-semibold text-ink-900">{list.length === 0 ? "No applications yet" : "Nobody in this group"}</p>
            <p className="text-sm text-ink-500 mt-1">Share your /join link to start receiving applications.</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {shown.map(a => {
              const isOpen = open === a.id;
              return (
                <li key={a.id} className="bg-white border-2 border-ink-900 rounded-2xl overflow-hidden">
                  <button onClick={() => setOpen(isOpen ? null : a.id)} className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-violet-50" aria-expanded={isOpen}>
                    <span className="w-10 h-10 shrink-0 rounded-full bg-violet-100 border-2 border-ink-900 flex items-center justify-center font-display font-bold">
                      {a.fullName.charAt(0).toUpperCase()}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block font-semibold text-ink-900 truncate">{a.fullName}</span>
                      <span className="block text-xs text-ink-500 truncate">{[a.role, a.suburb].filter(Boolean).join(" · ") || "—"}</span>
                    </span>
                    <span className="shrink-0 flex flex-col items-end gap-1">
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${tone(a.status)}`}>
                        {STATUSES.find(s => s.key === a.status)?.label ?? a.status}
                      </span>
                      <span className="text-[11px] text-ink-300">{fmt(a.createdAt)}</span>
                    </span>
                    <ChevronDown className={`w-4 h-4 text-ink-300 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                  </button>

                  {isOpen && (
                    <div className="border-t-2 border-violet-100 px-4 py-4 space-y-4">
                      <div className="flex flex-wrap gap-2">
                        <a href={`tel:${a.phone}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent-500 text-white text-sm font-bold"><Phone className="w-4 h-4" /> {a.phone}</a>
                        <a href={`mailto:${a.email}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border-2 border-ink-900 text-sm font-semibold"><Mail className="w-4 h-4" /> {a.email}</a>
                        {a.resumeUrl && (
                          <a href={a.resumeUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-violet-100 border-2 border-ink-900 text-sm font-semibold"><FileText className="w-4 h-4" /> Resume</a>
                        )}
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3">
                        <Detail k="Role" v={a.role} />
                        <Detail k="Experience" v={a.experience} />
                        <Detail k="Availability" v={a.availability} />
                        <Detail k="Can start" v={a.startDate} />
                        <Detail k="Pest licence" v={[a.pestLicence, a.licenceNumber].filter(Boolean).join(" · ")} />
                        <Detail k="Driver's licence" v={a.driversLicence ? "Yes" : "No"} />
                        <Detail k="Work rights" v={a.workRights} />
                        <div className="col-span-2 sm:col-span-1">
                          {(a.suburb || a.postcode) && (
                            <>
                              <p className="text-[11px] uppercase tracking-wider text-ink-300 font-semibold">Location</p>
                              <p className="text-sm text-ink-900 flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-violet-600" /> {[a.suburb, a.postcode].filter(Boolean).join(" ")}</p>
                            </>
                          )}
                        </div>
                      </div>

                      {a.message && (
                        <div className="bg-[#FBFDF4] border border-violet-100 rounded-xl p-3">
                          <p className="text-[11px] uppercase tracking-wider text-ink-300 font-semibold mb-1">About them</p>
                          <p className="text-sm text-ink-900 whitespace-pre-wrap">{a.message}</p>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <label className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                          Status
                          <select
                            value={a.status}
                            onChange={e => setStatus(a.id, e.target.value)}
                            className="border-2 border-ink-900 rounded-xl px-3 py-1.5 text-sm bg-white"
                          >
                            {STATUSES.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
                          </select>
                        </label>
                        <button onClick={() => remove(a)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold text-red-600 bg-red-50 border border-red-100 hover:bg-red-100">
                          <Trash2 className="w-4 h-4" /> Delete
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
