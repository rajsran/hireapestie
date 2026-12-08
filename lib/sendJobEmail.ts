import { Resend } from "resend";
import { logoAttachment, emailHeader } from "./emailLogo";
import { Job } from "./jobs";

function getClient() {
  return new Resend(process.env.RESEND_API_KEY!);
}

function formatJobDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

export async function sendJobScheduledEmail(job: Job): Promise<void> {
  if (!job.customerEmail) return;

  const resend = getClient();
  const FROM_EMAIL = process.env.POSTMARK_FROM_EMAIL ?? "Hire a Pestie <info@hireapestie.com.au>";
  const firstName = job.customerName?.split(" ")[0] ?? "there";
  const dateStr = formatJobDate(job.scheduledDate);
  const timeStr = job.scheduledTime ? ` at ${job.scheduledTime}` : "";

  const html = `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#1E2328;">
    ${emailHeader("Your Pest Inspection & Control Partner")}
    <div style="background:#ffffff;padding:32px;border:1px solid #DCEEB5;border-top:none;">
      <p style="font-size:16px;margin:0 0 16px;">Hi ${firstName},</p>
      <p style="color:#374151;line-height:1.6;margin:0 0 20px;">
        Your pest control job has been scheduled. Here are your booking details:
      </p>
      <div style="background:#5A8F1C;border-radius:10px;padding:20px;margin:20px 0;color:#ffffff;">
        <p style="color:#8CC63F;font-size:11px;letter-spacing:1px;text-transform:uppercase;margin:0 0 12px;">Scheduled Visit</p>
        <p style="font-size:18px;font-weight:bold;margin:0 0 4px;">${dateStr}${timeStr}</p>
        <p style="color:#DCEEB5;font-size:13px;margin:0;">${job.address}</p>
      </div>
      ${job.service ? `<p style="color:#374151;margin:16px 0 4px;"><strong>Service:</strong> ${job.service}</p>` : ""}
      <p style="color:#6b7280;font-size:13px;line-height:1.6;margin:20px 0 0;">
        Our technician will arrive at the scheduled time. If you need to reschedule, please call us as soon as possible.
      </p>
    </div>
    <div style="background:#FBFDF4;padding:20px 32px;border:1px solid #DCEEB5;border-top:none;border-radius:0 0 10px 10px;text-align:center;">
      <p style="color:#9ca3af;font-size:11px;margin:0;">Hire a Pestie · Melbourne · Geelong · Bendigo · Ballarat</p>
      <p style="color:#9ca3af;font-size:11px;margin:4px 0 0;">info@hireapestie.com.au · 0448 163 783</p>
    </div>
  </div>`;

  await resend.emails.send({
    from: FROM_EMAIL,
    to: job.customerEmail,
    subject: `Job scheduled — ${dateStr}${timeStr}`,
    html,
    attachments: [logoAttachment()],
  });
}
