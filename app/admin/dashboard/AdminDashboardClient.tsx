"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Project } from "@/lib/projects";
import {
  Plus, Trash2, FolderOpen, Pencil, Images, Users, Receipt, Contact,
  Inbox, Send, CheckCircle2, ArrowRight, Sparkles,
} from "lucide-react";

export interface DashStats {
  total: number;
  needsQuote: number;
  awaiting: number;
  accepted: number;
  thisWeek: number;
  unpaid: number;
  unpaidTotal: number;
}

export interface RecentLead {
  id: string;
  name: string;
  suburb: string;
  service: string;
  sent: boolean;
  accepted: boolean;
  finalQuote: number | null;
  createdAt: string;
}

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

function timeAgo(iso: string) {
  const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  return days < 7 ? `${days}d ago` : new Date(iso).toLocaleDateString("en-AU", { day: "2-digit", month: "short" });
}

function StatusPill({ lead }: { lead: RecentLead }) {
  if (lead.accepted) return <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-violet-100 text-violet-700">Accepted</span>;
  if (lead.sent)     return <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">Quote sent</span>;
  return <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-accent-500/15 text-accent-600">Needs quote</span>;
}

export default function AdminDashboardClient({
  projects: initial, stats, recent,
}: { projects: Project[]; stats: DashStats; recent: RecentLead[] }) {
  const [projects, setProjects] = useState(initial);
  const [deleting, setDeleting] = useState<string | null>(null);

  async function handleDelete(id: string) {
    if (!confirm("Delete this project? This cannot be undone.")) return;
    setDeleting(id);
    await fetch(`/api/admin/projects/${id}`, { method: "DELETE" });
    setProjects(p => p.filter(x => x.id !== id));
    setDeleting(null);
  }

  const cards = [
    { href: "/admin/leads", label: "New leads to quote", value: stats.needsQuote, hint: stats.needsQuote ? "Waiting on you" : "All caught up", Icon: Inbox,        tone: "bg-accent-500/15 text-accent-600", urgent: stats.needsQuote > 0 },
    { href: "/admin/leads", label: "Quotes awaiting reply", value: stats.awaiting, hint: "Sent, not accepted yet",                      Icon: Send,         tone: "bg-blue-100 text-blue-700" },
    { href: "/admin/leads", label: "Accepted quotes",       value: stats.accepted, hint: "Ready to invoice",                            Icon: CheckCircle2, tone: "bg-violet-100 text-violet-700" },
    { href: "/admin/invoices", label: "Unpaid invoices",    value: stats.unpaid,   hint: stats.unpaid ? `$${Math.round(stats.unpaidTotal).toLocaleString()} outstanding` : "Nothing owing", Icon: Receipt, tone: "bg-red-100 text-red-600" },
  ];

  const actions = [
    { href: "/admin/leads",        label: "View leads",    desc: "Review and send quotes",   Icon: Users },
    { href: "/admin/invoices",     label: "Invoices",      desc: "Create and send invoices", Icon: Receipt },
    { href: "/admin/customers",    label: "Customers",     desc: "Contact details & history", Icon: Contact },
    { href: "/admin/hero",         label: "Hero photos",   desc: "Change homepage images",   Icon: Images },
  ];

  return (
    <div className="bg-[#FBFDF4]">
      <div className="max-w-5xl mx-auto px-4 py-6">

        {/* Welcome */}
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-widest text-violet-700">{greeting()}</p>
          <h1 className="font-display font-bold text-3xl text-ink-900">Here&apos;s what needs your attention</h1>
          <p className="text-sm text-ink-500 mt-1">
            {stats.thisWeek} new {stats.thisWeek === 1 ? "lead" : "leads"} in the last 7 days · {stats.total} in total
          </p>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
          {cards.map(({ href, label, value, hint, Icon, tone, urgent }) => (
            <Link
              key={label}
              href={href}
              className={`group bg-white border-2 border-ink-900 rounded-2xl p-4 shadow-card hover:-translate-y-0.5 transition-transform ${urgent ? "ring-2 ring-accent-500 ring-offset-2" : ""}`}
            >
              <span className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${tone}`}>
                <Icon className="w-5 h-5" />
              </span>
              <p className="font-display font-bold text-3xl text-ink-900 leading-none">{value}</p>
              <p className="text-sm font-semibold text-ink-900 mt-1.5">{label}</p>
              <p className="text-xs text-ink-500 mt-0.5">{hint}</p>
            </Link>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* Recent leads */}
          <section className="lg:col-span-2 bg-white border-2 border-ink-900 rounded-2xl shadow-card overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-violet-100">
              <h2 className="font-display font-bold text-lg text-ink-900">Recent leads</h2>
              <Link href="/admin/leads" className="text-sm font-semibold text-violet-700 hover:underline flex items-center gap-1">
                See all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            {recent.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <Sparkles className="w-10 h-10 mx-auto mb-3 text-violet-400" />
                <p className="font-semibold text-ink-900">No leads yet</p>
                <p className="text-sm text-ink-500 mt-1">New quote requests from your website will show up here.</p>
              </div>
            ) : (
              <ul className="divide-y divide-violet-100">
                {recent.map(l => (
                  <li key={l.id}>
                    <Link href="/admin/leads" className="flex items-center gap-3 px-5 py-3.5 hover:bg-violet-50 transition-colors">
                      <span className="w-10 h-10 shrink-0 rounded-full bg-violet-100 border-2 border-ink-900 flex items-center justify-center font-display font-bold text-ink-900">
                        {l.name.charAt(0).toUpperCase()}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block font-semibold text-ink-900 truncate">{l.name}</span>
                        <span className="block text-xs text-ink-500 truncate">
                          {[l.service, l.suburb].filter(Boolean).join(" · ") || "No details yet"}
                        </span>
                      </span>
                      <span className="text-right shrink-0 flex flex-col items-end gap-1">
                        <StatusPill lead={l} />
                        <span className="text-[11px] text-ink-300">{timeAgo(l.createdAt)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Quick actions */}
          <section>
            <h2 className="font-display font-bold text-lg text-ink-900 mb-3">Quick actions</h2>
            <div className="flex flex-col gap-2.5">
              <Link href="/admin/projects/new" className="flex items-center gap-3 px-4 py-3.5 bg-accent-500 text-white font-bold rounded-2xl">
                <Plus className="w-5 h-5" /> Add a project
              </Link>
              {actions.map(({ href, label, desc, Icon }) => (
                <Link
                  key={label}
                  href={href}
                  className="flex items-center gap-3 px-4 py-3 bg-white border-2 border-ink-900 rounded-2xl hover:bg-violet-50 transition-colors"
                >
                  <span className="w-9 h-9 rounded-xl bg-violet-100 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-violet-700" />
                  </span>
                  <span className="leading-tight">
                    <span className="block font-semibold text-ink-900 text-sm">{label}</span>
                    <span className="block text-xs text-ink-500">{desc}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>

        {/* Projects */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-bold text-lg text-ink-900">Projects</h2>
            <span className="text-xs text-ink-500 bg-violet-50 border border-violet-100 px-2.5 py-1 rounded-full">
              {projects.length} total
            </span>
          </div>

          {projects.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-violet-400 rounded-2xl bg-white">
              <FolderOpen className="w-10 h-10 mx-auto mb-3 text-violet-400" />
              <p className="font-semibold text-ink-900">No projects yet</p>
              <p className="text-sm text-ink-500 mt-1 mb-5">Add your first project to show customers your work.</p>
              <Link href="/admin/projects/new" className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent-500 text-white font-bold rounded-full text-sm">
                <Plus className="w-4 h-4" /> Add First Project
              </Link>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {projects.map(p => (
                <div key={p.id} className="bg-white rounded-2xl overflow-hidden border-2 border-ink-900 flex">
                  <div className="relative w-24 shrink-0 bg-violet-50">
                    {p.imageUrls[0] ? (
                      <Image src={p.imageUrls[0]} alt={p.title} fill className="object-cover" />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-violet-400">
                        <FolderOpen className="w-6 h-6" />
                      </div>
                    )}
                    {p.imageUrls.length > 1 && (
                      <span className="absolute bottom-1 right-1 bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded-full leading-none">
                        +{p.imageUrls.length - 1}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 px-4 py-3 flex flex-col justify-between min-w-0">
                    <div>
                      <h3 className="font-bold text-ink-900 truncate text-sm">{p.title}</h3>
                      {p.description && <p className="text-xs text-ink-500 line-clamp-1 mt-0.5">{p.description}</p>}
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-[11px] text-ink-300">{new Date(p.createdAt).toLocaleDateString("en-AU")}</span>
                      <div className="flex items-center gap-1">
                        <Link href={`/admin/projects/${p.id}/edit`} aria-label={`Edit ${p.title}`} className="p-2 text-ink-500 hover:text-violet-700 hover:bg-violet-50 rounded-full transition-colors">
                          <Pencil className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(p.id)}
                          disabled={deleting === p.id}
                          aria-label={`Delete ${p.title}`}
                          className="p-2 text-ink-500 hover:text-red-600 hover:bg-red-50 rounded-full disabled:opacity-30 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
