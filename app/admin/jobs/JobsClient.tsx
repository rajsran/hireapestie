"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Briefcase, CalendarDays, Clock, MapPin, Phone, Mail, Trash2, DollarSign } from "lucide-react";
import { Job, JobStatus, JOB_STATUSES, JOB_STATUS_LABEL } from "@/lib/jobs";

const STATUS_STYLE: Record<JobStatus, { badge: string; chip: string }> = {
  to_do:       { badge: "bg-gray-100 text-gray-700 border-gray-200",     chip: "bg-gray-50 text-gray-600" },
  in_progress: { badge: "bg-blue-100 text-blue-700 border-blue-200",     chip: "bg-blue-50 text-blue-700" },
  completed:   { badge: "bg-green-100 text-green-700 border-green-200", chip: "bg-green-50 text-green-700" },
  paid:        { badge: "bg-violet-100 text-violet-700 border-violet-200", chip: "bg-violet-50 text-violet-700" },
};

function formatDate(dateStr: string): string {
  if (!dateStr) return "—";
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-AU", {
    weekday: "short", day: "numeric", month: "short", year: "numeric",
  });
}

export default function JobsClient({ initialJobs, error }: { initialJobs: Job[]; error?: string }) {
  const [jobs, setJobs] = useState(initialJobs);
  const [filter, setFilter] = useState<JobStatus | "all">("all");

  const counts = useMemo(() => {
    const c: Record<JobStatus | "all", number> = { all: jobs.length, to_do: 0, in_progress: 0, completed: 0, paid: 0 };
    for (const j of jobs) c[j.status]++;
    return c;
  }, [jobs]);

  const visibleJobs = filter === "all" ? jobs : jobs.filter(j => j.status === filter);

  async function updateStatus(id: string, status: JobStatus) {
    setJobs(prev => prev.map(j => (j.id === id ? { ...j, status } : j)));
    await fetch("/api/admin/jobs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this job? This cannot be undone.")) return;
    setJobs(prev => prev.filter(j => j.id !== id));
    await fetch(`/api/admin/jobs?id=${id}`, { method: "DELETE" });
  }

  return (
    <div className="min-h-screen px-4 md:px-8 py-6 md:py-10">
      <div className="max-w-5xl mx-auto">
        <Link href="/admin/dashboard" className="inline-flex items-center gap-1.5 text-sm text-ink-500 hover:text-violet-700 mb-4">
          <ArrowLeft className="w-4 h-4" /> Dashboard
        </Link>

        <header className="flex items-center justify-between mb-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-violet-700">Admin</p>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-ink-900 flex items-center gap-2">
              <Briefcase className="w-7 h-7 text-violet-700" /> Jobs
            </h1>
          </div>
          <span className="text-xs text-ink-500">{counts.all} total</span>
        </header>

        {error && (
          <div className="mb-4 text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">{error}</div>
        )}

        <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
          {(["all", ...JOB_STATUSES] as const).map(key => {
            const label = key === "all" ? "All" : JOB_STATUS_LABEL[key];
            const active = filter === key;
            return (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
                  active
                    ? "bg-ink-900 text-white border-ink-900"
                    : "bg-white text-ink-700 border-gray-200 hover:border-violet-300"
                }`}
              >
                {label} <span className={`ml-1 ${active ? "opacity-70" : "text-ink-400"}`}>{counts[key]}</span>
              </button>
            );
          })}
        </div>

        {visibleJobs.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center text-sm text-ink-500">
            {jobs.length === 0
              ? "No jobs yet. Go to Leads and click \"Convert to Job\" on a lead."
              : "No jobs with this status."}
          </div>
        ) : (
          <div className="grid gap-3">
            {visibleJobs.map(job => (
              <JobCard key={job.id} job={job} onStatusChange={updateStatus} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function JobCard({ job, onStatusChange, onDelete }: {
  job: Job;
  onStatusChange: (id: string, status: JobStatus) => void;
  onDelete: (id: string) => void;
}) {
  const style = STATUS_STYLE[job.status];
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-ink-900 text-sm">{job.customerName ?? "Unknown"}</span>
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${style.badge}`}>
              {JOB_STATUS_LABEL[job.status]}
            </span>
            {job.service && (
              <span className="text-[10px] font-semibold uppercase tracking-wide text-orange-500">{job.service}</span>
            )}
          </div>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-600">
            <span className="inline-flex items-center gap-1"><CalendarDays className="w-3.5 h-3.5 text-ink-400" />{formatDate(job.scheduledDate)}</span>
            {job.scheduledTime && <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-ink-400" />{job.scheduledTime}</span>}
            {job.finalQuote != null && <span className="inline-flex items-center gap-1"><DollarSign className="w-3.5 h-3.5 text-ink-400" />${job.finalQuote.toLocaleString()} + GST</span>}
          </div>
        </div>
        <button
          onClick={() => onDelete(job.id)}
          className="text-gray-300 hover:text-red-500 transition-colors"
          aria-label="Delete job"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="bg-gray-50 rounded-xl px-3 py-2.5 text-xs text-ink-700 space-y-1 mb-3">
        <div className="flex items-start gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-ink-400 mt-0.5 shrink-0" />
          <span>{job.address}</span>
        </div>
        {job.customerPhone && (
          <div className="flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-ink-400" />
            <a href={`tel:${job.customerPhone}`} className="hover:text-violet-700">{job.customerPhone}</a>
          </div>
        )}
        {job.customerEmail && (
          <div className="flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-ink-400" />
            <a href={`mailto:${job.customerEmail}`} className="hover:text-violet-700">{job.customerEmail}</a>
          </div>
        )}
        {job.notes && <p className="text-ink-600 pt-1">{job.notes}</p>}
      </div>

      <div className="flex items-center gap-2">
        <label className="text-[10px] uppercase tracking-wider font-semibold text-ink-400">Status</label>
        <select
          value={job.status}
          onChange={e => onStatusChange(job.id, e.target.value as JobStatus)}
          className={`text-xs font-semibold rounded-lg px-2 py-1.5 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-400 ${style.chip}`}
        >
          {JOB_STATUSES.map(s => (
            <option key={s} value={s}>{JOB_STATUS_LABEL[s]}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
