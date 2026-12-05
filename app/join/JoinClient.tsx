"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, Loader2, Upload, ShieldCheck, Users, Wrench, Heart, Phone, ArrowLeft } from "lucide-react";

const ROLES = ["Pest Technician", "Pest Inspector", "Timber Pest Technician", "Apprentice Technician", "Office & Customer Support"];
const EXPERIENCE = ["No experience", "Under 1 year", "1–3 years", "3–5 years", "5+ years"];
const LICENCE = ["Yes, I hold a pest control licence", "Currently studying / applying", "No, not yet"];
const WORK_RIGHTS = ["Australian citizen", "Permanent resident", "Visa with work rights", "Other"];
const AVAILABILITY = ["Full-time", "Part-time", "Casual"];

const perks = [
  { Icon: Wrench,      title: "Training provided", text: "Learn on the job with experienced Pesties." },
  { Icon: ShieldCheck, title: "Licensed & insured", text: "A professional, safety-first team." },
  { Icon: Users,       title: "Friendly crew",     text: "A fun, supportive team culture." },
  { Icon: Heart,       title: "Meaningful work",   text: "Keep local families and businesses pest-free." },
];

const input =
  "w-full bg-white border-2 border-ink-900 rounded-xl px-4 py-3 text-base text-ink-900 placeholder:text-ink-300 focus:outline-none focus:ring-2 focus:ring-accent-500";
const label = "block text-sm font-semibold text-ink-900 mb-1.5";

function Field({ id, title, required, children }: { id: string; title: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className={label}>
        {title} {required && <span className="text-accent-600" aria-hidden>*</span>}
      </label>
      {children}
    </div>
  );
}

export default function JoinClient() {
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setStatus("sending");
    try {
      const res = await fetch("/api/join", { method: "POST", body: new FormData(e.currentTarget) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      setStatus("done");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError((err as Error).message);
      setStatus("idle");
    }
  }

  return (
    <div className="min-h-screen bg-[#FBFDF4]">
      {/* Simple standalone header */}
      <header className="bg-white border-b-4 border-violet-400">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/join" aria-label="Hire a Pestie — careers">
            <Image src="/logo.png" alt="Hire a Pestie" width={140} height={55} priority className="h-11 w-auto" />
          </Link>
          <Link href="/" className="flex items-center gap-1.5 text-sm font-semibold text-ink-700 hover:text-violet-700">
            <ArrowLeft className="w-4 h-4" /> Back to website
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-dots border-b-4 border-ink-900">
        <div className="max-w-5xl mx-auto px-4 py-12 md:py-16 text-center">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-violet-700 bg-white border-2 border-ink-900 rounded-full px-4 py-1.5 shadow-[3px_3px_0_0_#1E2328] mb-5">
            We&apos;re hiring
          </span>
          <h1 className="font-display font-bold text-4xl md:text-6xl text-ink-900 leading-tight mb-4">
            Become a <span className="mark-orange text-violet-700">Pestie!</span>
          </h1>
          <p className="text-ink-500 text-base md:text-lg max-w-2xl mx-auto">
            Join the Hire a Pestie crew and help keep homes and businesses across Melbourne, Geelong, Bendigo and Ballarat pest-free. Fill in the form below and we&apos;ll be in touch.
          </p>
        </div>
      </section>

      <main className="max-w-5xl mx-auto px-4 py-10 md:py-14">
        {/* Perks */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-10">
          {perks.map(({ Icon, title, text }) => (
            <div key={title} className="bg-white border-2 border-ink-900 rounded-2xl p-4 shadow-card">
              <span className="w-10 h-10 rounded-xl bg-violet-100 border-2 border-ink-900 flex items-center justify-center mb-3">
                <Icon className="w-5 h-5 text-violet-700" />
              </span>
              <p className="font-display font-bold text-ink-900 text-sm leading-snug">{title}</p>
              <p className="text-xs text-ink-500 mt-1 leading-relaxed">{text}</p>
            </div>
          ))}
        </div>

        {status === "done" ? (
          <div className="max-w-xl mx-auto bg-white border-2 border-ink-900 rounded-3xl shadow-card-lg p-8 text-center" role="status">
            <CheckCircle2 className="w-14 h-14 mx-auto text-violet-600 mb-4" />
            <h2 className="font-display font-bold text-3xl text-ink-900 mb-2">Application sent!</h2>
            <p className="text-ink-500 mb-6">
              Thanks for applying to join the Pestie crew. We&apos;ve sent a confirmation to your email and our team will be in touch soon.
            </p>
            <Link href="/" className="inline-flex items-center justify-center px-7 py-3 bg-accent-500 text-white font-bold rounded-full text-sm">
              Back to the website
            </Link>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="max-w-3xl mx-auto bg-white border-2 border-ink-900 rounded-3xl shadow-card-lg p-5 sm:p-8 space-y-8">
            {/* Honeypot — hidden from people, bots fill it in */}
            <div className="hidden" aria-hidden>
              <label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
            </div>

            <fieldset className="space-y-4">
              <legend className="font-display font-bold text-xl text-ink-900 mb-1">About you</legend>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field id="fullName" title="Full name" required>
                  <input id="fullName" name="fullName" required autoComplete="name" className={input} placeholder="Jane Smith" />
                </Field>
                <Field id="phone" title="Mobile number" required>
                  <input id="phone" name="phone" type="tel" required autoComplete="tel" className={input} placeholder="04xx xxx xxx" />
                </Field>
                <Field id="email" title="Email address" required>
                  <input id="email" name="email" type="email" required autoComplete="email" className={input} placeholder="you@example.com" />
                </Field>
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <Field id="suburb" title="Suburb">
                      <input id="suburb" name="suburb" autoComplete="address-level2" className={input} placeholder="Melbourne" />
                    </Field>
                  </div>
                  <Field id="postcode" title="Postcode">
                    <input id="postcode" name="postcode" inputMode="numeric" maxLength={4} autoComplete="postal-code" className={input} placeholder="3000" />
                  </Field>
                </div>
              </div>
            </fieldset>

            <fieldset className="space-y-4">
              <legend className="font-display font-bold text-xl text-ink-900 mb-1">The role</legend>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field id="role" title="Role you're applying for" required>
                  <select id="role" name="role" required defaultValue="" className={input}>
                    <option value="" disabled>Select a role…</option>
                    {ROLES.map(r => <option key={r}>{r}</option>)}
                  </select>
                </Field>
                <Field id="availability" title="Availability">
                  <select id="availability" name="availability" defaultValue="" className={input}>
                    <option value="" disabled>Select…</option>
                    {AVAILABILITY.map(r => <option key={r}>{r}</option>)}
                  </select>
                </Field>
                <Field id="experience" title="Pest control experience">
                  <select id="experience" name="experience" defaultValue="" className={input}>
                    <option value="" disabled>Select…</option>
                    {EXPERIENCE.map(r => <option key={r}>{r}</option>)}
                  </select>
                </Field>
                <Field id="startDate" title="When can you start?">
                  <input id="startDate" name="startDate" type="date" className={input} />
                </Field>
              </div>
            </fieldset>

            <fieldset className="space-y-4">
              <legend className="font-display font-bold text-xl text-ink-900 mb-1">Licences & work rights</legend>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field id="pestLicence" title="Pest control licence">
                  <select id="pestLicence" name="pestLicence" defaultValue="" className={input}>
                    <option value="" disabled>Select…</option>
                    {LICENCE.map(r => <option key={r}>{r}</option>)}
                  </select>
                </Field>
                <Field id="licenceNumber" title="Licence number (if any)">
                  <input id="licenceNumber" name="licenceNumber" className={input} placeholder="Optional" />
                </Field>
                <Field id="workRights" title="Work rights in Australia" required>
                  <select id="workRights" name="workRights" required defaultValue="" className={input}>
                    <option value="" disabled>Select…</option>
                    {WORK_RIGHTS.map(r => <option key={r}>{r}</option>)}
                  </select>
                </Field>
                <div>
                  <span className={label}>Do you hold a driver&apos;s licence?</span>
                  <div className="flex gap-3">
                    {[["yes", "Yes"], ["no", "No"]].map(([v, t], i) => (
                      <label key={v} className="flex-1 flex items-center justify-center gap-2 border-2 border-ink-900 rounded-xl py-3 cursor-pointer font-semibold text-sm has-[:checked]:bg-violet-100">
                        <input type="radio" name="driversLicence" value={v} defaultChecked={i === 0} className="accent-[#5A8F1C]" /> {t}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </fieldset>

            <fieldset className="space-y-4">
              <legend className="font-display font-bold text-xl text-ink-900 mb-1">Tell us more</legend>
              <Field id="message" title="Why would you like to be a Pestie?">
                <textarea id="message" name="message" rows={4} maxLength={2000} className={input} placeholder="A few lines about you, your experience and what you're looking for…" />
              </Field>
              <div>
                <span className={label}>Resume / CV <span className="font-normal text-ink-500">(optional · PDF or Word, max 5 MB)</span></span>
                <label htmlFor="resume" className="flex items-center gap-3 border-2 border-dashed border-violet-400 rounded-xl px-4 py-4 cursor-pointer hover:bg-violet-50">
                  <Upload className="w-5 h-5 text-violet-700 shrink-0" />
                  <span className="text-sm text-ink-700 truncate">{fileName || "Choose a file…"}</span>
                  <input
                    id="resume" name="resume" type="file" accept=".pdf,.doc,.docx" className="sr-only"
                    onChange={e => setFileName(e.target.files?.[0]?.name ?? "")}
                  />
                </label>
              </div>
            </fieldset>

            {error && (
              <p role="alert" className="bg-red-50 border-2 border-red-300 text-red-700 text-sm rounded-xl px-4 py-3">{error}</p>
            )}

            <button
              type="submit"
              disabled={status === "sending"}
              className="w-full inline-flex items-center justify-center gap-2 px-8 py-4 bg-accent-500 text-white font-bold rounded-full text-base disabled:opacity-60"
            >
              {status === "sending" ? <><Loader2 className="w-5 h-5 animate-spin" /> Sending…</> : "Submit application"}
            </button>
            <p className="text-center text-xs text-ink-500">
              Prefer to talk? Call <a href="tel:0448163783" className="font-semibold text-violet-700 inline-flex items-center gap-1"><Phone className="w-3 h-3" /> 0448 163 783</a>
            </p>
          </form>
        )}
      </main>
    </div>
  );
}
