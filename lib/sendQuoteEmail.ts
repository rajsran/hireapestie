import { Resend } from "resend";
import { logoAttachment, emailHeader } from "./emailLogo";
import { QuoteLead, calcEstimate, isTurfService, calcTurfEstimate } from "./pricing";

function getClient() {
  return new Resend(process.env.RESEND_API_KEY!);
}

function buildCustomerHtml(lead: QuoteLead, estimate: { low: number; high: number; note?: string } | null, leadId?: string): string {
  const firstName = lead.name?.split(" ")[0] ?? "there";
  const isLandscaping = lead.service === "Landscaping";
  const isTurf = isTurfService(lead.service);

  const estimateHtml = isLandscaping
    ? `<div style="background:#F3F9E6;border:1px solid #DCEEB5;border-radius:10px;padding:20px;text-align:center;margin:20px 0;">
        <p style="font-weight:bold;color:#44700F;margin:0 0 6px;">Free On-Site Consultation</p>
        <p style="color:#44700F;font-size:12px;margin:0;">We'll visit, discuss your vision, and provide a fixed quote — no obligation.</p>
      </div>`
    : lead.estimatedTotal != null
      ? `<div style="background:#232B5C;border-radius:10px;padding:20px;text-align:center;margin:20px 0;">
          <p style="color:#9ca3af;font-size:11px;letter-spacing:1px;text-transform:uppercase;margin:0 0 6px;">Estimated Total</p>
          <p style="color:#ffffff;font-size:32px;font-weight:bold;margin:0 0 4px;">$${lead.estimatedTotal.toLocaleString()}</p>
          <p style="color:#6b7280;font-size:12px;margin:0;">Based on details provided · Final confirmed on-site</p>
        </div>`
    : estimate
      ? `<div style="background:#1E2328;border-radius:10px;padding:20px;text-align:center;margin:20px 0;">
          <p style="color:#9ca3af;font-size:11px;letter-spacing:1px;text-transform:uppercase;margin:0 0 6px;">Starting Price</p>
          <p style="color:#ffffff;font-size:28px;font-weight:bold;margin:0 0 6px;">$${estimate.low.toLocaleString()} – $${estimate.high.toLocaleString()}</p>
          ${estimate.note ? `<p style="color:#6b7280;font-size:12px;margin:0;">${estimate.note}</p>` : ""}
        </div>`
      : `<div style="background:#FBFDF4;border:1px solid #DCEEB5;border-radius:10px;padding:20px;text-align:center;margin:20px 0;">
          <p style="font-weight:bold;margin:0 0 6px;">Free On-Site Inspection Required</p>
          <p style="color:#6b7280;font-size:12px;margin:0;">We'll come to you and provide a fixed accurate quote — no obligation.</p>
        </div>`;

  const jobRows = isLandscaping
    ? [["Service", lead.service]]
    : isTurf
      ? lead.areaM2
        ? [
            ["Service",  lead.service],
            ["Area",     `${lead.areaM2} m²`],
            ...(lead.billingPeriod ? [["Billing", lead.billingPeriod]] : []),
            ...(lead.quoteLineItems && lead.quoteLineItems.length > 1
              ? lead.quoteLineItems.slice(1).map(li => [`+ ${li.description}`, li.price])
              : []),
          ]
        : lead.service === "Bird Proofing Mesh"
          ? [["Service", lead.service], ["Panels", lead.panels]]
          : [["Service", lead.service], ["Area", lead.turfSize], ["Treatment", lead.serviceDetail]]
      : [["Service", lead.type || lead.service], ["Size", lead.size], ["Timeline", lead.timeline]];

  return `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#1E2328;">
    ${emailHeader(`Your Pest Inspection &amp; Control Partner`)}

    <div style="background:#ffffff;padding:32px;border:1px solid #DCEEB5;border-top:none;">
      <p style="font-size:16px;margin:0 0 16px;">Hi ${firstName},</p>
      <p style="color:#374151;line-height:1.6;margin:0 0 20px;">
        ${isLandscaping
          ? "Thanks for your landscaping enquiry! We've received your details and will be in touch shortly to arrange a free on-site consultation."
          : "Thanks for getting in touch with Hire a Pestie! Here's your quote summary based on the details you provided. We've also attached a <strong>PDF copy</strong> to this email for your records."
        }
      </p>

      <h2 style="font-size:13px;color:#232B5C;letter-spacing:1px;text-transform:uppercase;margin:0 0 12px;">Job Details</h2>
      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
        ${jobRows.filter(([, v]) => v).map(([label, value], i) => `
          <tr style="background:${i % 2 === 0 ? "#F3F9E6" : "#ffffff"};">
            <td style="padding:9px 12px;font-size:13px;color:#6b7280;width:40%;">${label}</td>
            <td style="padding:9px 12px;font-size:13px;font-weight:bold;color:#1E2328;">${value}</td>
          </tr>
        `).join("")}
      </table>

      ${leadId ? `
      <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom:10px;">
        <tr>
          <td align="center" bgcolor="#F58A1F" style="border-radius:999px;border:2px solid #1E2328;padding:0;">
            <a href="${BASE_URL}/quote/accept?lead=${leadId}" style="display:block;padding:16px 24px;color:#ffffff;font-weight:bold;font-size:16px;text-decoration:none;font-family:Arial,sans-serif;text-align:center;">&#10003; Accept Quote</a>
          </td>
        </tr>
      </table>
      <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom:20px;">
        <tr>
          <td align="center" bgcolor="#ffffff" style="border-radius:999px;border:2px solid #1E2328;padding:0;">
            <a href="${BASE_URL}/quote/help?lead=${leadId}" style="display:block;padding:16px 24px;color:#1E2328;font-weight:bold;font-size:16px;text-decoration:none;font-family:Arial,sans-serif;text-align:center;">? Need Help</a>
          </td>
        </tr>
      </table>` : ""}

      ${estimateHtml}

      <div style="background:#FFF4E5;border:1px solid #F9C98A;border-radius:8px;padding:14px;margin-bottom:24px;">
        <p style="color:#92400e;font-size:12px;line-height:1.6;margin:0;">
          <strong>Note:</strong> This is a rough estimate only. Final price depends on site conditions, access, soil type, and materials. A free on-site visit gives you a fixed, accurate quote.
        </p>
      </div>

      <p style="color:#374151;line-height:1.6;margin:0 0 16px;">
        Our team will be in touch within 30 minutes to confirm your booking.
        ${leadId ? "" : `Or feel free to call us directly:`}
      </p>

      ${leadId ? "" : `
      <div style="text-align:center;margin:24px 0;">
        <a href="tel:0448163783" style="display:inline-block;background:#F58A1F;border:2px solid #1E2328;color:#ffffff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:bold;font-size:14px;width:220px;">
          Call 0448 163 783
        </a>
      </div>`}
    </div>

    <div style="background:#FBFDF4;padding:20px 32px;border:1px solid #DCEEB5;border-top:none;border-radius:0 0 10px 10px;text-align:center;">
      <p style="color:#9ca3af;font-size:11px;margin:0;">Hire a Pestie · Melbourne · Geelong · Bendigo · Ballarat</p>
      <p style="color:#9ca3af;font-size:11px;margin:4px 0 0;">info@hireapestie.com.au · 0448 163 783</p>
    </div>
  </div>`;
}

function buildBusinessHtml(lead: QuoteLead, estimate: { low: number; high: number; note?: string } | null): string {
  const timestamp = new Date().toLocaleString("en-AU", { timeZone: "Australia/Melbourne" });
  const isLandscaping = lead.service === "Landscaping";
  const isTurf = isTurfService(lead.service);

  const estimateStr = estimate
    ? `$${estimate.low.toLocaleString()} – $${estimate.high.toLocaleString()}${estimate.note ? ` (${estimate.note})` : ""}`
    : "Needs on-site";

  const rows = isLandscaping
    ? [
        ["Name",    lead.name],
        ["Email",   lead.email],
        ["Phone",   lead.phone],
        ["Service", lead.service],
      ]
    : isTurf
      ? lead.service === "Bird Proofing Mesh"
        ? [
            ["Name",     lead.name],
            ["Email",    lead.email],
            ["Phone",    lead.phone],
            ["Service",  lead.service],
            ["Panels",   lead.panels],
            ["Estimate", estimateStr],
          ]
        : [
            ["Name",      lead.name],
            ["Email",     lead.email],
            ["Phone",     lead.phone],
            ["Service",   lead.service],
            ["Levels",    lead.levels],
            ["Roof Type", lead.roofType],
            ["Bedrooms",  lead.bedrooms],
            ["Estimate",  estimateStr],
          ]
      : [
          ["Name",     lead.name],
          ["Email",    lead.email],
          ["Phone",    lead.phone],
          ["Service",  lead.type || lead.service],
          ["Size",     lead.size],
          ["Timeline", lead.timeline],
          ["Estimate", estimateStr],
        ];

  return `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#1E2328;">
    <div style="background:#1E2328;padding:20px 28px;border-radius:10px 10px 0 0;">
      <h2 style="color:#ffffff;margin:0;font-size:18px;">New ${isLandscaping ? "Landscaping Enquiry" : "Quote Lead"}</h2>
      <p style="color:#6b7280;margin:4px 0 0;font-size:12px;">${timestamp}</p>
    </div>
    <div style="background:#ffffff;padding:28px;border:1px solid #DCEEB5;border-top:none;border-radius:0 0 10px 10px;">
      <table style="width:100%;border-collapse:collapse;">
        ${rows.filter(([, v]) => v && v !== "Not provided").map(([label, value], i) => `
          <tr style="background:${i % 2 === 0 ? "#FBFDF4" : "#ffffff"};">
            <td style="padding:9px 12px;font-size:13px;color:#6b7280;width:35%;">${label}</td>
            <td style="padding:9px 12px;font-size:13px;font-weight:bold;">${value}</td>
          </tr>
        `).join("")}
      </table>
      ${!isLandscaping ? `<p style="margin:20px 0 0;font-size:12px;color:#9ca3af;">PDF quote attached — same one sent to the customer.</p>` : ""}
    </div>
  </div>`;
}

const BASE_URL = "https://hireapestie.com.au";

export async function sendFinalQuoteEmail(lead: QuoteLead, pdfBuffer: Buffer, finalAmount: number, leadId?: string): Promise<void> {
  if (!lead.email) return;

  const resend = getClient();
  const FROM_EMAIL = process.env.POSTMARK_FROM_EMAIL ?? "Hire a Pestie <info@hireapestie.com.au>";
  const firstName = lead.name?.split(" ")[0] ?? "there";

  const acceptUrl = leadId ? `${BASE_URL}/quote/accept?lead=${leadId}` : null;
  const helpUrl   = leadId ? `${BASE_URL}/quote/help?lead=${leadId}`   : null;

  const actionButtons = acceptUrl ? `
    <p style="color:#374151;font-size:14px;margin:20px 0 14px;">Ready to go ahead? Use the buttons below:</p>
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom:10px;">
      <tr>
        <td align="center" bgcolor="#F58A1F" style="border-radius:999px;border:2px solid #1E2328;padding:0;">
          <a href="${acceptUrl}" style="display:block;padding:16px 24px;color:#ffffff;font-weight:bold;font-size:16px;text-decoration:none;font-family:Arial,sans-serif;text-align:center;">&#10003; Accept Quote</a>
        </td>
      </tr>
    </table>
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom:24px;">
      <tr>
        <td align="center" bgcolor="#ffffff" style="border-radius:999px;border:2px solid #1E2328;padding:0;">
          <a href="${helpUrl}" style="display:block;padding:16px 24px;color:#1E2328;font-weight:bold;font-size:16px;text-decoration:none;font-family:Arial,sans-serif;text-align:center;">? Need Help</a>
        </td>
      </tr>
    </table>` : `
    <p style="color:#374151;font-size:14px;margin:20px 0 14px;">To confirm your booking, call us:</p>
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom:24px;">
      <tr>
        <td align="center" bgcolor="#232B5C" style="border-radius:8px;padding:0;">
          <a href="tel:0448163783" style="display:block;padding:16px 24px;color:#ffffff;font-weight:bold;font-size:16px;text-decoration:none;font-family:Arial,sans-serif;text-align:center;">Call 0448 163 783</a>
        </td>
      </tr>
    </table>`;

  const html = `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#1E2328;">
    ${emailHeader(`Your Pest Inspection & Control Partner`)}
    <div style="background:#ffffff;padding:32px;border:1px solid #DCEEB5;border-top:none;">
      <p style="font-size:16px;margin:0 0 16px;">Hi ${firstName},</p>
      <p style="color:#374151;line-height:1.6;margin:0 0 20px;">
        Great news! We've reviewed your job details and prepared your <strong>final confirmed quote</strong>. Please find your PDF attached.
      </p>
      ${actionButtons}
      <div style="background:#5A8F1C;border-radius:10px;padding:24px;text-align:center;margin:20px 0;">
        <p style="color:#8CC63F;font-size:11px;letter-spacing:1px;text-transform:uppercase;margin:0 0 6px;">Final Quote</p>
        <p style="color:#ffffff;font-size:36px;font-weight:bold;margin:0 0 6px;">$${finalAmount.toLocaleString()}</p>
        <p style="color:#8CC63F;font-size:12px;margin:0;">Fixed price · No hidden costs</p>
      </div>
    </div>
    <div style="background:#FBFDF4;padding:20px 32px;border:1px solid #DCEEB5;border-top:none;border-radius:0 0 10px 10px;text-align:center;">
      <p style="color:#9ca3af;font-size:11px;margin:0;">Hire a Pestie · Melbourne · Geelong · Bendigo · Ballarat</p>
      <p style="color:#9ca3af;font-size:11px;margin:4px 0 0;">info@hireapestie.com.au · 0448 163 783</p>
    </div>
  </div>`;

  await resend.emails.send({
    from: FROM_EMAIL,
    to: lead.email,
    subject: `Your Final Quote from Hire a Pestie — $${finalAmount.toLocaleString()}`,
    html,
    attachments: [{
      filename: `HireAPestie-FinalQuote-${lead.name?.replace(/\s+/g, "-") ?? "Customer"}.pdf`,
      content: pdfBuffer,
    }, logoAttachment()],
  });
}

export async function sendAcceptedNotificationEmail(lead: QuoteLead & { finalQuote?: number }, address: string): Promise<void> {
  const resend = getClient();
  const FROM_EMAIL     = process.env.POSTMARK_FROM_EMAIL ?? "Hire a Pestie <info@hireapestie.com.au>";
  const BUSINESS_EMAIL = process.env.ADMIN_EMAIL ?? process.env.POSTMARK_FROM_EMAIL ?? "info@hireapestie.com.au";
  const timestamp = new Date().toLocaleString("en-AU", { timeZone: "Australia/Melbourne" });

  const html = `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#1E2328;">
    <div style="background:#5A8F1C;padding:20px 28px;border-radius:10px 10px 0 0;">
      <h2 style="color:#ffffff;margin:0;font-size:18px;">✓ Quote Accepted!</h2>
      <p style="color:#8CC63F;margin:4px 0 0;font-size:12px;">${timestamp}</p>
    </div>
    <div style="background:#ffffff;padding:28px;border:1px solid #DCEEB5;border-top:none;border-radius:0 0 10px 10px;">
      <p style="color:#374151;margin:0 0 20px;font-size:14px;">
        <strong>${lead.name ?? "A customer"}</strong> has accepted their quote. Here are their details:
      </p>
      <table style="width:100%;border-collapse:collapse;">
        ${[
          ["Name",     lead.name],
          ["Phone",    lead.phone],
          ["Email",    lead.email],
          ["Service",  lead.service],
          ["Quote",    lead.finalQuote ? `$${lead.finalQuote.toLocaleString()}` : "—"],
          ["Address",  address],
          ["Suburb",   lead.suburb ? `${lead.suburb}${lead.postcode ? " " + lead.postcode : ""}` : lead.postcode],
        ].filter(([, v]) => v && v !== "Not provided").map(([label, value], i) => `
          <tr style="background:${i % 2 === 0 ? "#F3F9E6" : "#ffffff"};">
            <td style="padding:10px 12px;font-size:13px;color:#6b7280;width:35%;">${label}</td>
            <td style="padding:10px 12px;font-size:13px;font-weight:bold;color:#1E2328;">${value}</td>
          </tr>
        `).join("")}
      </table>
    </div>
  </div>`;

  await resend.emails.send({
    from: FROM_EMAIL,
    to: BUSINESS_EMAIL,
    subject: `✓ Quote Accepted — ${lead.name ?? "Customer"} · $${lead.finalQuote?.toLocaleString() ?? "?"}`,
    html,
  });
}

export async function sendHelpNotificationEmail(lead: QuoteLead & { finalQuote?: number }): Promise<void> {
  const resend = getClient();
  const FROM_EMAIL     = process.env.POSTMARK_FROM_EMAIL ?? "Hire a Pestie <info@hireapestie.com.au>";
  const BUSINESS_EMAIL = process.env.ADMIN_EMAIL ?? process.env.POSTMARK_FROM_EMAIL ?? "info@hireapestie.com.au";
  const timestamp = new Date().toLocaleString("en-AU", { timeZone: "Australia/Melbourne" });

  const html = `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#1E2328;">
    <div style="background:#b45309;padding:20px 28px;border-radius:10px 10px 0 0;">
      <h2 style="color:#ffffff;margin:0;font-size:18px;">? Customer Needs Help</h2>
      <p style="color:#F9C98A;margin:4px 0 0;font-size:12px;">${timestamp}</p>
    </div>
    <div style="background:#ffffff;padding:28px;border:1px solid #DCEEB5;border-top:none;border-radius:0 0 10px 10px;">
      <p style="color:#374151;margin:0 0 20px;font-size:14px;">
        <strong>${lead.name ?? "A customer"}</strong> clicked "Need Help" on their final quote. Please follow up with them.
      </p>
      <table style="width:100%;border-collapse:collapse;">
        ${[
          ["Name",    lead.name],
          ["Phone",   lead.phone],
          ["Email",   lead.email],
          ["Service", lead.service],
          ["Quote",   lead.finalQuote ? `$${lead.finalQuote.toLocaleString()}` : "—"],
        ].filter(([, v]) => v && v !== "Not provided").map(([label, value], i) => `
          <tr style="background:${i % 2 === 0 ? "#FFF4E5" : "#ffffff"};">
            <td style="padding:10px 12px;font-size:13px;color:#6b7280;width:35%;">${label}</td>
            <td style="padding:10px 12px;font-size:13px;font-weight:bold;color:#1E2328;">${value}</td>
          </tr>
        `).join("")}
      </table>
    </div>
  </div>`;

  await resend.emails.send({
    from: FROM_EMAIL,
    to: BUSINESS_EMAIL,
    subject: `? Help Requested — ${lead.name ?? "Customer"} · ${lead.service ?? "Quote"}`,
    html,
  });
}

export async function sendEarlyLeadEmail(contact: {
  name: string;
  phone: string;
  email?: string;
  postcode?: string;
  suburb?: string;
}): Promise<void> {
  const resend = getClient();
  const FROM_EMAIL     = process.env.POSTMARK_FROM_EMAIL ?? "Hire a Pestie <info@hireapestie.com.au>";
  const BUSINESS_EMAIL = process.env.ADMIN_EMAIL ?? process.env.POSTMARK_FROM_EMAIL ?? "info@hireapestie.com.au";
  const timestamp = new Date().toLocaleString("en-AU", { timeZone: "Australia/Melbourne" });

  const rows = [
    ["Name",     contact.name],
    ["Phone",    contact.phone],
    ["Email",    contact.email],
    ["Postcode", contact.postcode],
    ["Suburb",   contact.suburb],
  ].filter(([, v]) => v && v !== "Not provided");

  const html = `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#1E2328;">
    <div style="background:#5A8F1C;padding:20px 28px;border-radius:10px 10px 0 0;">
      <h2 style="color:#ffffff;margin:0;font-size:18px;">🔔 New Lead Started</h2>
      <p style="color:#DCEEB5;margin:4px 0 0;font-size:12px;">${timestamp}</p>
    </div>
    <div style="background:#ffffff;padding:28px;border:1px solid #DCEEB5;border-top:none;border-radius:0 0 10px 10px;">
      <p style="color:#374151;margin:0 0 16px;font-size:14px;">
        A customer just entered their contact details and is choosing a service. Follow up now if they don't complete the quote.
      </p>
      <table style="width:100%;border-collapse:collapse;">
        ${rows.map(([label, value], i) => `
          <tr style="background:${i % 2 === 0 ? "#F3F9E6" : "#ffffff"};">
            <td style="padding:9px 12px;font-size:13px;color:#6b7280;width:35%;">${label}</td>
            <td style="padding:9px 12px;font-size:13px;font-weight:bold;color:#1E2328;">${value}</td>
          </tr>
        `).join("")}
      </table>
      <p style="color:#9ca3af;font-size:11px;margin:20px 0 0;">
        A full lead email will follow once they select a service and submit. This is an early notification only.
      </p>
    </div>
  </div>`;

  await resend.emails.send({
    from: FROM_EMAIL,
    to: BUSINESS_EMAIL,
    subject: `🔔 Early Lead: ${contact.name} just started a quote`,
    html,
  });
}

export async function sendQuoteEmail(lead: QuoteLead, pdfBuffer: Buffer, leadId?: string): Promise<void> {
  const resend = getClient();
  const FROM_EMAIL     = process.env.POSTMARK_FROM_EMAIL ?? "Hire a Pestie <info@hireapestie.com.au>";
  const BUSINESS_EMAIL = process.env.ADMIN_EMAIL ?? process.env.POSTMARK_FROM_EMAIL ?? "info@hireapestie.com.au";
  const estimate = isTurfService(lead.service) ? calcTurfEstimate(lead) : calcEstimate(lead);
  const attachment = {
    filename: `HireAPestie-Quote-${lead.name?.replace(/\s+/g, "-") ?? "Customer"}.pdf`,
    content: pdfBuffer,
  };

  const sends: Promise<unknown>[] = [];

  if (lead.email) {
    sends.push(resend.emails.send({
      from: FROM_EMAIL,
      to: lead.email,
      subject: `Your Hire a Pestie Quote — ${lead.service}`,
      html: buildCustomerHtml(lead, estimate, leadId),
      attachments: [attachment, logoAttachment()],
    }));
  }

  sends.push(resend.emails.send({
    from: FROM_EMAIL,
    to: BUSINESS_EMAIL,
    subject: `New Lead: ${lead.name ?? "Unknown"} — ${lead.service}`,
    html: buildBusinessHtml(lead, estimate),
    attachments: [attachment, logoAttachment()],
  }));

  await Promise.all(sends);
}
