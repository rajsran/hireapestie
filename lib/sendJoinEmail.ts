import { Resend } from "resend";
import { logoAttachment, emailHeader } from "./emailLogo";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export interface JoinEmailData {
  fullName: string;
  email: string;
  phone: string;
  suburb?: string;
  postcode?: string;
  role?: string;
  experience?: string;
  pestLicence?: string;
  licenceNumber?: string;
  driversLicence?: boolean;
  workRights?: string;
  availability?: string;
  startDate?: string;
  message?: string;
  resumeUrl?: string;
}

// Emails are best-effort: the application is already saved before this runs,
// so a mail failure never loses an applicant.
export async function sendJoinEmails(a: JoinEmailData): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  const resend = new Resend(key);
  const FROM = process.env.POSTMARK_FROM_EMAIL ?? "Hire a Pestie <info@hireapestie.com.au>";
  const TO = process.env.ADMIN_EMAIL ?? process.env.BUSINESS_EMAIL ?? "info@hireapestie.com.au";
  const first = esc(a.fullName.split(" ")[0] || "there");

  const rows: [string, string | undefined][] = [
    ["Name", a.fullName], ["Email", a.email], ["Phone", a.phone],
    ["Location", [a.suburb, a.postcode].filter(Boolean).join(" ")],
    ["Role", a.role], ["Experience", a.experience],
    ["Pest licence", [a.pestLicence, a.licenceNumber].filter(Boolean).join(" · ")],
    ["Driver's licence", a.driversLicence ? "Yes" : "No"],
    ["Work rights", a.workRights], ["Availability", a.availability],
    ["Can start", a.startDate], ["Resume", a.resumeUrl],
  ];
  const table = rows
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:8px 12px;color:#6b7280;font-size:13px;width:140px;">${k}</td><td style="padding:8px 12px;font-size:13px;font-weight:bold;color:#1E2328;">${esc(v!)}</td></tr>`)
    .join("");

  const wrap = (tagline: string, body: string) => `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#1E2328;">
    ${emailHeader(tagline)}
    <div style="background:#ffffff;padding:28px 32px;border:1px solid #DCEEB5;border-top:none;border-radius:0 0 10px 10px;">${body}</div>
  </div>`;

  const adminHtml = wrap("New team application", `
    <p style="font-size:15px;margin:0 0 16px;"><strong>${esc(a.fullName)}</strong> has applied to join Hire a Pestie.</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#FBFDF4;border-radius:8px;margin-bottom:16px;">${table}</table>
    ${a.message ? `<p style="font-size:12px;color:#6b7280;margin:0 0 4px;">ABOUT THEM</p><p style="font-size:14px;line-height:1.6;margin:0;white-space:pre-wrap;">${esc(a.message)}</p>` : ""}`);

  const applicantHtml = wrap("Welcome to the Pestie crew!", `
    <p style="font-size:16px;margin:0 0 14px;">Hi ${first},</p>
    <p style="font-size:14px;line-height:1.7;margin:0 0 14px;">Thanks for applying to join Hire a Pestie${a.role ? ` as a <strong>${esc(a.role)}</strong>` : ""}. We&rsquo;ve received your application and our team will be in touch soon.</p>
    <p style="font-size:14px;line-height:1.7;margin:0;">Questions in the meantime? Call us on <a href="tel:0448163783" style="color:#5A8F1C;font-weight:bold;">0448 163 783</a>.</p>`);

  const attachments = [logoAttachment()];
  await Promise.allSettled([
    resend.emails.send({ from: FROM, to: TO, replyTo: a.email, subject: `New applicant: ${a.fullName}${a.role ? ` — ${a.role}` : ""}`, html: adminHtml, attachments }),
    resend.emails.send({ from: FROM, to: a.email, subject: "We've received your application — Hire a Pestie", html: applicantHtml, attachments }),
  ]);
}
