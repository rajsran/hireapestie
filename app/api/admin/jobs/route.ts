import { NextRequest, NextResponse } from "next/server";
import { checkAdminRequest } from "@/lib/adminAuth";
import { listJobs, createJobFromLead, updateJob, deleteJob, JOB_STATUSES } from "@/lib/jobs";
import { sendJobScheduledEmail } from "@/lib/sendJobEmail";

export const runtime = "nodejs";
export const maxDuration = 30;

const normalisePhone = (phone: string): string => {
  const digits = phone.replace(/\s+/g, "").replace(/[^\d+]/g, "");
  if (digits.startsWith("0")) return "+61" + digits.slice(1);
  if (!digits.startsWith("+")) return "+" + digits;
  return digits;
};

const sendSms = async (to: string, body: string): Promise<void> => {
  const url = process.env.SMS_GATEWAY_URL;
  const key = process.env.SMS_GATEWAY_KEY;
  if (!url || !key) return;
  await fetch(`${url}/api/sms/send`, {
    method: "POST",
    signal: AbortSignal.timeout(8000),
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ to, body }),
  });
};

function formatSmsDate(dateStr: string): string {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-AU", {
    weekday: "short", day: "numeric", month: "short",
  });
}

export async function GET(req: NextRequest) {
  if (!checkAdminRequest(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const jobs = await listJobs();
    return NextResponse.json({ jobs });
  } catch (err) {
    console.error("[jobs] list failed:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!checkAdminRequest(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: {
    leadId?: string;
    address?: string;
    scheduledDate?: string;
    scheduledTime?: string;
    notes?: string;
    notify?: boolean;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const address = (body.address ?? "").trim();
  const scheduledDate = (body.scheduledDate ?? "").trim();
  if (!address || !scheduledDate) {
    return NextResponse.json({ error: "Address and scheduled date are required" }, { status: 400 });
  }

  try {
    const job = await createJobFromLead({
      leadId: body.leadId,
      address,
      scheduledDate,
      scheduledTime: body.scheduledTime || undefined,
      notes: body.notes || undefined,
    });

    if (body.notify !== false) {
      const firstName = (job.customerName ?? "").split(" ")[0] || "there";
      const dateShort = formatSmsDate(job.scheduledDate);
      const timeStr = job.scheduledTime ? ` at ${job.scheduledTime}` : "";
      await Promise.all([
        job.customerEmail
          ? sendJobScheduledEmail(job).catch(err => console.error("[jobs] email failed:", err))
          : null,
        job.customerPhone
          ? sendSms(
              normalisePhone(job.customerPhone),
              `Hi ${firstName}, your Hire a Pestie job is booked for ${dateShort}${timeStr} at ${job.address}. See you then!`,
            ).catch(err => console.error("[jobs] sms failed:", err))
          : null,
      ]);
    }

    return NextResponse.json({ ok: true, job });
  } catch (err) {
    console.error("[jobs] create failed:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!checkAdminRequest(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: {
    id?: string;
    status?: string;
    address?: string;
    scheduledDate?: string;
    scheduledTime?: string;
    notes?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  if (!body.id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  if (body.status && !JOB_STATUSES.includes(body.status as never)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  try {
    await updateJob(body.id, {
      status: body.status as never,
      address: body.address,
      scheduledDate: body.scheduledDate,
      scheduledTime: body.scheduledTime,
      notes: body.notes,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[jobs] update failed:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!checkAdminRequest(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  try {
    await deleteJob(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[jobs] delete failed:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
