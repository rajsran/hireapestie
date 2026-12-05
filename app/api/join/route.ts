import { NextRequest, NextResponse } from "next/server";
import { getDb, initDb } from "@/lib/db";
import { storeFile } from "@/lib/storage";
import { sendJoinEmails } from "@/lib/sendJoinEmail";

export const runtime = "nodejs";

const ROLES = ["Pest Technician", "Pest Inspector", "Timber Pest Technician", "Apprentice Technician", "Office & Customer Support"];
const MAX_RESUME = 5 * 1024 * 1024;
const RESUME_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
};

// Light in-memory throttle: 5 applications / 10 min per IP (per server instance).
const hits = new Map<string, number[]>();
function throttled(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter(t => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

const str = (v: FormDataEntryValue | null, max = 500) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    if (throttled(ip)) {
      return NextResponse.json({ error: "Too many applications. Please try again later." }, { status: 429 });
    }

    const form = await req.formData();

    // Honeypot: real people never fill this hidden field.
    if (str(form.get("website"))) return NextResponse.json({ ok: true });

    const fullName = str(form.get("fullName"), 100);
    const email = str(form.get("email"), 150).toLowerCase();
    const phone = str(form.get("phone"), 30);
    if (fullName.length < 2) return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    if (phone.replace(/\D/g, "").length < 8) return NextResponse.json({ error: "Please enter a valid phone number." }, { status: 400 });

    const role = str(form.get("role"), 60);
    if (role && !ROLES.includes(role)) return NextResponse.json({ error: "Invalid role." }, { status: 400 });

    let resumeUrl: string | null = null;
    const resume = form.get("resume");
    if (resume instanceof File && resume.size > 0) {
      const ext = RESUME_TYPES[resume.type];
      if (!ext) return NextResponse.json({ error: "Resume must be a PDF or Word document." }, { status: 400 });
      if (resume.size > MAX_RESUME) return NextResponse.json({ error: "Resume must be under 5 MB." }, { status: 400 });
      const name = `resumes/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
      resumeUrl = await storeFile(name, resume, resume.type);
    }

    const a = {
      fullName, email, phone,
      suburb: str(form.get("suburb"), 80),
      postcode: str(form.get("postcode"), 10),
      role,
      experience: str(form.get("experience"), 60),
      pestLicence: str(form.get("pestLicence"), 60),
      licenceNumber: str(form.get("licenceNumber"), 60),
      driversLicence: str(form.get("driversLicence")) === "yes",
      workRights: str(form.get("workRights"), 80),
      availability: str(form.get("availability"), 60),
      startDate: str(form.get("startDate"), 40),
      message: str(form.get("message"), 2000),
      resumeUrl: resumeUrl ?? undefined,
    };

    const id = `app-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    await initDb();
    const sql = getDb();
    await sql`
      INSERT INTO applicants (
        id, full_name, email, phone, suburb, postcode, role, experience,
        pest_licence, licence_number, drivers_licence, work_rights,
        availability, start_date, message, resume_url
      ) VALUES (
        ${id}, ${a.fullName}, ${a.email}, ${a.phone}, ${a.suburb || null}, ${a.postcode || null},
        ${a.role || null}, ${a.experience || null}, ${a.pestLicence || null}, ${a.licenceNumber || null},
        ${a.driversLicence}, ${a.workRights || null}, ${a.availability || null},
        ${a.startDate || null}, ${a.message || null}, ${resumeUrl}
      )
    `;

    // Best effort — never fails the application.
    sendJoinEmails(a).catch(err => console.error("Join email failed:", err));

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Join submit error:", err);
    return NextResponse.json({ error: "Something went wrong. Please try again or call 0448 163 783." }, { status: 500 });
  }
}
