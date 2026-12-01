import { Resend } from "resend";
import { logoAttachment, emailHeader } from "./emailLogo";
import { InvoiceData } from "./generateInvoicePdf";

function getClient() {
  return new Resend(process.env.RESEND_API_KEY!);
}

export async function sendInvoiceEmail(invoice: InvoiceData, pdfBuffer: Buffer): Promise<void> {
  if (!invoice.customerEmail) return;

  const resend = getClient();
  const FROM_EMAIL     = process.env.POSTMARK_FROM_EMAIL ?? "Hire a Pestie <info@hireapestie.com.au>";
  const BUSINESS_EMAIL = process.env.BUSINESS_EMAIL ?? FROM_EMAIL;
  const firstName = invoice.customerName?.split(" ")[0] ?? "there";

  const dueDateHtml = invoice.dueDate
    ? `<p style="color:#92400e;font-size:13px;margin:0 0 4px;"><strong>Payment due:</strong> ${new Date(invoice.dueDate).toLocaleDateString("en-AU", { day: "2-digit", month: "long", year: "numeric" })}</p>`
    : "";

  const jobRows = [
    ["Service",   invoice.service],
    ["Area", invoice.propertySize],
    ["Treatment", invoice.serviceDetail],
  ].filter(([, v]) => v);

  const jobTableHtml = jobRows.length > 0 ? `
    <h2 style="font-size:13px;color:#232B5C;letter-spacing:1px;text-transform:uppercase;margin:0 0 10px;">Job Details</h2>
    <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
      ${jobRows.map(([label, value], i) => `
        <tr style="background:${i % 2 === 0 ? "#F3F9E6" : "#ffffff"};">
          <td style="padding:8px 12px;font-size:13px;color:#6b7280;width:40%;">${label}</td>
          <td style="padding:8px 12px;font-size:13px;font-weight:bold;color:#1E2328;">${value}</td>
        </tr>
      `).join("")}
    </table>` : "";

  const customerHtml = `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#1E2328;">
    ${emailHeader(`Tax Invoice — ${invoice.invoiceNumber}`)}
    <div style="background:#ffffff;padding:32px;border:1px solid #DCEEB5;border-top:none;">
      <p style="font-size:16px;margin:0 0 16px;">Hi ${firstName},</p>
      <p style="color:#374151;line-height:1.6;margin:0 0 20px;">
        Please find your invoice attached. Thank you for choosing Hire a Pestie!
      </p>

      ${jobTableHtml}

      <div style="background:#232B5C;border-radius:10px;padding:24px;text-align:center;margin:20px 0;">
        <p style="color:#DCEEB5;font-size:11px;letter-spacing:1px;text-transform:uppercase;margin:0 0 6px;">Amount Due</p>
        <p style="color:#ffffff;font-size:36px;font-weight:bold;margin:0 0 4px;">$${invoice.amount.toLocaleString("en-AU", { minimumFractionDigits: 2 })}</p>
        <p style="color:#DCEEB5;font-size:12px;margin:0;">Includes GST</p>
      </div>

      ${dueDateHtml ? `<div style="background:#FFF4E5;border:1px solid #F9C98A;border-radius:8px;padding:14px;margin-bottom:20px;">${dueDateHtml}</div>` : ""}

      ${invoice.notes ? `<p style="color:#6b7280;font-size:13px;margin:0 0 16px;">${invoice.notes}</p>` : ""}

      <p style="color:#374151;line-height:1.6;margin:0;">
        Questions? Call us on <strong>0448 163 783</strong> or reply to this email.
      </p>
    </div>
    <div style="background:#FBFDF4;padding:20px 32px;border:1px solid #DCEEB5;border-top:none;border-radius:0 0 10px 10px;text-align:center;">
      <p style="color:#9ca3af;font-size:11px;margin:0;">Hire a Pestie · ABN 33 656 465 262 · Melbourne VIC</p>
      <p style="color:#9ca3af;font-size:11px;margin:4px 0 0;">info@hireapestie.com.au · 0448 163 783</p>
    </div>
  </div>`;

  const adminBannerHtml = `
    <div style="background:#F3F9E6;border:1px solid #d1d5db;border-radius:8px;padding:12px 16px;margin-bottom:24px;font-size:12px;color:#374151;">
      <strong>Admin copy</strong> — invoice sent to ${invoice.customerEmail}
    </div>`;

  const attachment = {
    filename: `HireAPestie-Invoice-${invoice.invoiceNumber}.pdf`,
    content: pdfBuffer,
  };

  await Promise.all([
    resend.emails.send({
      from: FROM_EMAIL,
      to: invoice.customerEmail,
      subject: `Tax Invoice ${invoice.invoiceNumber} — Hire a Pestie`,
      html: customerHtml,
      attachments: [attachment, logoAttachment()],
    }),
    resend.emails.send({
      from: FROM_EMAIL,
      to: BUSINESS_EMAIL,
      subject: `[Copy] Invoice ${invoice.invoiceNumber} — ${invoice.customerName ?? "Customer"}`,
      html: customerHtml.replace(
        '<div style="background:#ffffff;padding:32px;border:1px solid #DCEEB5;border-top:none;">',
        `<div style="background:#ffffff;padding:32px;border:1px solid #DCEEB5;border-top:none;">${adminBannerHtml}`
      ),
      attachments: [attachment, logoAttachment()],
    }),
  ]);
}
